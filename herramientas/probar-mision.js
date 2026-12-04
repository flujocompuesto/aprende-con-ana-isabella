// Prueba la Misión del día (js/mision-motor.js) sin navegador.
//   node herramientas/probar-mision.js
// Arma la misión de 400 días seguidos (con y sin datos de Tablas) y revisa
// que cada reto tenga 4 opciones distintas con una sola correcta, que la
// respuesta sea de verdad la correcta, que el mismo día dé la misma misión,
// que nada se repita dos días seguidos, y la racha (cambios de mes y de año).
// Termina con "TODO BIEN" o con la lista de problemas.

const assert = require("assert");
const Mision = require("../js/mision-motor.js");
const { ADIVINANZAS, CHISTES } = require("../js/chistes-datos.js");
const { TEMAS } = require("../js/ingles-datos.js");
const { UNIDADES_PT } = require("../js/portugues-unidades.js");

const problemas = [];
const revisar = (cond, texto) => {
  if (!cond) problemas.push(texto);
};

const sentido = (es) => es.replace(/\s*\(.*?\)\s*/g, " ").trim().toLowerCase();
const PALABRAS_EN = Object.values(TEMAS).flatMap((t) => t.palabras);
const PALABRAS_PT = UNIDADES_PT.flatMap((u) => u.palabras || []);

// La respuesta que DEBERÍA ser la correcta, calculada aparte del motor.
function respuestaEsperada(reto) {
  if (reto.tipo === "tabla" || reto.tipo === "cuenta") {
    const p = reto.pregunta;
    let m;
    if ((m = /^(\d+) × (\d+) = \?$/.exec(p))) return String(+m[1] * +m[2]);
    if ((m = /^(\d+) \+ (\d+) = \?$/.exec(p))) return String(+m[1] + +m[2]);
    if ((m = /^(\d+) − (\d+) = \?$/.exec(p))) return String(+m[1] - +m[2]);
    if ((m = /^□ \+ (\d+) = (\d+)$/.exec(p))) return String(+m[2] - +m[1]);
    return null;
  }
  if (reto.tipo === "ingles") return reto.voz.texto;
  if (reto.tipo === "portugues") {
    const pt = /«(.+)»/.exec(reto.pregunta)[1];
    return (PALABRAS_PT.find((p) => p.pt === pt) || {}).es;
  }
  if (reto.tipo === "adivinanza") {
    const a = ADIVINANZAS.find((x) => x.texto.join("|") === reto.versos.join("|"));
    return a && a.respuesta;
  }
  return null;
}

const TIPOS = ["tabla", "ingles", "adivinanza", "portugues", "cuenta"];
const TABLAS_FALSAS = { "3x7": { caja: 0 }, "6x8": { caja: 1 }, "2x2": { caja: 4 }, "4x9": { caja: 0 } };

let fecha = "2026-12-01";
let anterior = null;
const usados = { adivinanza: [], ingles: [], portugues: [], chiste: [] };
for (let dia = 0; dia < 400; dia++, fecha = Mision.sumarDias(fecha, 1)) {
  for (const tablas of [undefined, TABLAS_FALSAS]) {
    const m = Mision.delDia(fecha, { tablas });
    revisar(m.retos.length === Mision.RETOS, `${fecha}: ${m.retos.length} retos`);
    revisar(
      TIPOS.every((t) => m.retos.filter((r) => r.tipo === t).length === 1),
      `${fecha}: no hay uno de cada tipo`
    );
    revisar(m.chiste && m.chiste.p && m.chiste.r, `${fecha}: sin chiste`);
    assert.deepStrictEqual(Mision.delDia(fecha, { tablas }), m, `${fecha}: el mismo día dio otra misión`);
    for (const r of m.retos) {
      const donde = `${fecha} ${r.tipo}`;
      revisar(r.opciones.length === 4, `${donde}: ${r.opciones.length} opciones`);
      revisar(new Set(r.opciones).size === r.opciones.length, `${donde}: opciones repetidas ${r.opciones}`);
      revisar(r.opciones.every((o) => typeof o === "string" && o.trim()), `${donde}: opción vacía`);
      revisar(r.correcta >= 0 && r.correcta < 4, `${donde}: sin correcta`);
      const esperada = respuestaEsperada(r);
      revisar(esperada && r.opciones[r.correcta] === esperada, `${donde}: la correcta es «${r.opciones[r.correcta]}» y debía ser «${esperada}»`);
      revisar(r.opciones.every((o) => !/^-|^0$/.test(o)), `${donde}: número negativo o cero ${r.opciones}`);
      if (r.tipo === "portugues") {
        revisar(new Set(r.opciones.map(sentido)).size === 4, `${donde}: dos opciones dicen lo mismo ${r.opciones}`);
      }
      if (r.tipo === "ingles") {
        revisar(r.dibujo.emoji || r.dibujo.color || r.dibujo.texto, `${donde}: sin dibujo`);
      }
      if (r.tipo === "tabla" && tablas) {
        const [a, b] = r.pregunta.match(/\d+/g).map(Number).sort((x, y) => x - y);
        revisar(`${a}x${b}` === "3x7" || `${a}x${b}` === "4x9", `${donde}: con datos de Tablas debía salir 3×7 o 4×9 (salió ${r.pregunta})`);
      }
    }
    if (!tablas) {
      const de = (t) => m.retos.find((r) => r.tipo === t);
      usados.adivinanza.push(de("adivinanza").versos.join("|"));
      usados.ingles.push(de("ingles").voz.texto);
      usados.portugues.push(de("portugues").pregunta);
      usados.chiste.push(m.chiste.id);
      if (anterior) {
        for (const t of Object.keys(usados)) {
          const lista = usados[t];
          revisar(lista[lista.length - 1] !== lista[lista.length - 2], `${fecha}: ${t} repetido dos días seguidos`);
        }
      }
      anterior = m;
    }
  }
}

// Cada lista se usa entera antes de repetir: en tantos días como elementos
// tenga, desde el comienzo de una vuelta, no hay repetidos.
const n0 = Math.round(Date.UTC(2026, 11, 1) / 86400000);
for (const [t, largo] of [["adivinanza", ADIVINANZAS.length], ["chiste", CHISTES.length]]) {
  const inicio = (largo - (n0 % largo)) % largo; // primer día de una vuelta
  const vuelta = usados[t].slice(inicio, inicio + largo);
  revisar(vuelta.length === largo && new Set(vuelta).size === largo, `${t}: se repite antes de usar los ${largo}`);
}
revisar(new Set(usados.ingles).size > 150, `inglés: solo ${new Set(usados.ingles).size} palabras distintas en 400 días`);
revisar(PALABRAS_EN.length >= 100, "inglés: pocas palabras");

// ---- Estrellas ----
assert.strictEqual(Mision.estrellas(5), 3);
assert.strictEqual(Mision.estrellas(4), 3);
assert.strictEqual(Mision.estrellas(3), 2);
assert.strictEqual(Mision.estrellas(2), 1);
assert.strictEqual(Mision.estrellas(0), 1);

// ---- Racha ----
const dias = (...fechas) => Object.fromEntries(fechas.map((f) => [f, 2]));
assert.strictEqual(Mision.racha({}, "2026-12-03"), 0);
assert.strictEqual(Mision.racha(dias("2026-12-03"), "2026-12-03"), 1, "hecha hoy");
assert.strictEqual(Mision.racha(dias("2026-12-02", "2026-12-01"), "2026-12-03"), 2, "solo ayer: sigue viva");
assert.strictEqual(Mision.racha(dias("2026-12-01"), "2026-12-03"), 0, "hueco de un día: se corta");
assert.strictEqual(Mision.racha(dias("2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"), "2026-12-03"), 4, "cambio de mes");
assert.strictEqual(Mision.racha(dias("2026-12-31", "2027-01-01"), "2027-01-01"), 2, "cambio de año");
assert.strictEqual(Mision.racha(dias("2028-02-28", "2028-02-29", "2028-03-01"), "2028-03-01"), 3, "año bisiesto");
assert.strictEqual(Mision.racha({ "2026-12-03": 0, "2026-12-02": 3 }, "2026-12-03"), 1, "0 estrellas no cuenta");
assert.strictEqual(Mision.mejorRacha(dias("2026-11-01", "2026-11-02", "2026-11-03", "2026-11-10", "2026-12-31", "2027-01-01")), 3);
assert.strictEqual(Mision.mejorRacha({}), 0);
assert.strictEqual(Mision.sumarDias("2026-03-31", 1), "2026-04-01");
assert.strictEqual(Mision.sumarDias("2027-01-01", -1), "2026-12-31");
const semana = Mision.semana(dias("2026-12-03", "2026-11-29"), "2026-12-03");
assert.deepStrictEqual(semana.map((d) => d.letra).join(""), "VSDLMMJ"); // el 3-dic-2026 es jueves
assert.deepStrictEqual(semana.map((d) => d.hecha), [false, false, true, false, false, false, true]);
assert.ok(semana[6].esHoy && !semana[5].esHoy);

if (problemas.length) {
  console.log(problemas.slice(0, 40).join("\n"));
  console.log(`\n${problemas.length} problema(s)`);
  process.exit(1);
}
console.log(`400 días de misiones (con y sin datos de Tablas), estrellas y racha.`);
console.log("TODO BIEN");
