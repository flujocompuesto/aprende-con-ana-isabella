// Prueba el resumen para papá (js/resumen-motor.js) sin navegador.
//   node herramientas/probar-resumen.js
// Casos: sin nada guardado, una semana que cruza el cambio de mes, «le
// cuesta» (no marca un nivel probado una sola vez), dos aparatos juntados con
// progreso.html (no se cuenta dos veces) y las tarjetas de index.html (cada
// juego con su data-juego y data-max, y que algún juego guarde con ese nombre).
// Termina con "TODO BIEN" o con lo que falló.

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const Resumen = require("../js/resumen-motor.js");
const { combinar } = require("../js/progreso.js");

const RAIZ = path.join(__dirname, "..");

// ---- El catálogo, igual que lo arma js/resumen.js desde index.html ----
const index = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
const tarjetas = [...index.matchAll(/<a class="juego-card[^"]*"([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, cuerpo]) => ({
  juego: (/data-juego="([^"]+)"/.exec(attrs) || [])[1] || ((/id="tarjeta-mision"/.test(attrs) && "mision") || null),
  max: Number((/data-max="(\d+)"/.exec(attrs) || [])[1] || 0),
  ruta: ((/href="([^"]+)"/.exec(attrs) || [])[1] || "").replace(/\.html$/, ""),
  nombre: ((/<h3>([^<]+)<\/h3>/.exec(cuerpo) || [])[1] || "").trim(),
}));
const codigo = fs.readdirSync(path.join(RAIZ, "js")).map((f) => fs.readFileSync(path.join(RAIZ, "js", f), "utf8")).join("\n");
for (const t of tarjetas) {
  assert.ok(t.juego, `tarjeta sin data-juego: ${t.nombre}`);
  assert.ok(t.nombre, `tarjeta de ${t.juego} sin <h3>`);
  if (t.juego !== "mision") {
    assert.ok(t.max > 0, `${t.juego}: falta data-max`);
    assert.ok(codigo.includes(`finDePartida("${t.juego}"`), `${t.juego}: ningún juego guarda con ese nombre (finDePartida)`);
  }
}
assert.strictEqual(new Set(tarjetas.map((t) => t.juego)).size, tarjetas.length, "dos tarjetas con el mismo data-juego");
const catalogo = tarjetas;

// ---- Sin nada guardado ----
const vacio = Resumen.calcular({ hoy: "2026-12-03", catalogo });
assert.strictEqual(vacio.diasJugados, 0);
assert.strictEqual(vacio.partidas, 0);
assert.deepStrictEqual(vacio.leCuesta, []);
assert.strictEqual(vacio.registroDesde, null);
assert.strictEqual(vacio.dias.length, 7);
assert.ok(vacio.dias[6].esHoy && vacio.dias[6].fecha === "2026-12-03");
assert.strictEqual(vacio.sinProbar.length, catalogo.filter((c) => c.max > 0).length, "sin nada, todo está sin probar");

// ---- Una semana que cruza el cambio de mes ----
const dia = (juegos, abiertas = {}) => ({ juegos, abiertas });
const partida = (partidas, estrellas, bajas, niveles = {}, fallos = {}) => ({ partidas, estrellas, bajas, niveles, fallos });
const actividad = {
  "2026-11-26": dia({ tablas: partida(5, 5, 3) }), // fuera de la semana (es de la anterior)
  "2026-11-27": dia({ tablas: partida(1, 1, 1, { repaso: { partidas: 1, bajas: 1, mejor: 1 } }, { "7 × 8": 2 }) }, { "juegos/tablas": 1 }),
  "2026-11-30": dia(
    { tablas: partida(2, 3, 1, { repaso: { partidas: 2, bajas: 1, mejor: 2 } }, { "7 × 8": 1, "6 × 9": 1 }), ortografia: partida(1, 1, 1, { dificil: { partidas: 1, bajas: 1, mejor: 1 } }) },
    { "juegos/tablas": 1, "juegos/ortografia": 1, "juegos/chistes": 2 }
  ),
  "2026-12-03": dia({ ingles: partida(1, 3, 0, { animales: { partidas: 1, bajas: 0, mejor: 3 } }, { "dog = perro": 1 }) }, { "juegos/ingles-divertido": 1 }),
};
const progreso = { tablas: { repaso: 2 }, chistes: { facil: 3, medio: 3, dificil: 3 }, ingles: { animales: 3 } };
const tablas = { "7x8": { caja: 0, fallos: 3 }, "6x9": { caja: 1, fallos: 1 }, "2x2": { caja: 4, fallos: 0 }, "3x4": { caja: 2, fallos: 0 } };
const mision = { "2026-12-02": 3, "2026-12-01": 2, "2026-11-30": 1 };
const r = Resumen.calcular({ actividad, progreso, tablas, mision, ajedrez: { dia: "2026-12-02", racha: 5 }, catalogo, hoy: "2026-12-03" });

assert.deepStrictEqual(r.dias.map((d) => d.fecha), ["2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"]);
assert.strictEqual(r.dias.map((d) => d.letra).join(""), "VSDLMMJ");
assert.strictEqual(r.diasJugados, 3);
assert.strictEqual(r.partidas, 5, "1 + 3 + 1 (sin el 26-nov)");
assert.strictEqual(r.partidasAntes, 5, "el 26-nov es de la semana anterior");
assert.strictEqual(r.jugados[0].juego, "tablas");
assert.strictEqual(r.jugados.find((j) => j.juego === "chistes").abiertas, 2, "los chistes cuentan aunque no tengan partidas");
// Tablas: el repaso tuvo 3 partidas, 2 de 1 estrella → le cuesta. Ortografía
// difícil se probó UNA vez: no se marca.
assert.deepStrictEqual(r.leCuesta.map((x) => x.juego), ["tablas"]);
assert.strictEqual(r.leCuesta[0].niveles[0].nivel, "Repaso");
assert.deepStrictEqual(r.equivocaciones.find((x) => x.juego === "tablas").cosas[0], ["7 × 8", 3]);
assert.deepStrictEqual(r.tablasFlojas.map((x) => x.multiplicacion), ["7 × 8", "6 × 9"], "la 3×4 nunca falló y la 2×2 ya está dominada");
assert.strictEqual(r.tablasDominadas, 1);
assert.ok(r.completos.includes("Chistes y adivinanzas"));
assert.ok(r.tresEstrellas.includes("Inglés divertido · Animales"));
assert.ok(!r.sinProbar.some((x) => ["tablas", "ortografia", "chistes", "ingles"].includes(x.juego)));
assert.strictEqual(r.mision.racha, 3, "hoy todavía no, pero ayer sí: sigue viva");
assert.strictEqual(r.mision.semana, 3);
assert.strictEqual(r.ajedrez.racha, 5);
assert.strictEqual(r.registroDesde, "2026-11-26");
assert.strictEqual(r.totalEstrellas, 2 + 9 + 3);

// ---- Dos aparatos juntados con progreso.html: no se cuenta dos veces ----
const tablet = { "2026-12-03": dia({ tablas: partida(2, 4, 1, { repaso: { partidas: 2, bajas: 1, mejor: 3 } }, { "7 × 8": 1 }) }) };
const compu = { "2026-12-03": dia({ tablas: partida(1, 1, 1, { repaso: { partidas: 1, bajas: 1, mejor: 1 } }, { "6 × 9": 2 }) }), "2026-12-02": dia({ memoria: partida(1, 3, 0) }) };
const juntas = combinar("aprende:actividad", tablet, compu);
const otraVez = combinar("aprende:actividad", juntas, compu);
assert.deepStrictEqual(otraVez, juntas, "cargar el mismo código dos veces no cambia nada");
const rj = Resumen.calcular({ actividad: juntas, catalogo, hoy: "2026-12-03" });
assert.strictEqual(rj.partidas, 3, "2 (el mayor de tablas) + 1 de memoria");
assert.deepStrictEqual(rj.equivocaciones.find((x) => x.juego === "tablas").cosas, [["6 × 9", 2], ["7 × 8", 1]]);

// ---- Cuántas multiplicaciones tiene Tablas (igual que TODAS en js/tablas.js) ----
const claves = new Set();
for (let a = 2; a <= 10; a++) for (let b = 1; b <= 10; b++) claves.add(`${Math.min(a, b)}x${Math.max(a, b)}`);
assert.strictEqual(Resumen.TOTAL_TABLAS, claves.size);

// ---- Nombres de niveles ----
assert.strictEqual(Resumen.nombreNivel("tabla-7"), "Tabla del 7");
assert.strictEqual(Resumen.nombreNivel("dificil"), "Difícil");
assert.strictEqual(Resumen.nombreNivel("semillas-sofia"), "Semillas sofia");

console.log(`${catalogo.length} tarjetas de la portada; resumen vacío, semana con cambio de mes, «le cuesta» y dos aparatos.`);
console.log("TODO BIEN");
