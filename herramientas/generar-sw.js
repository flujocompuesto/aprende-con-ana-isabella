// Arma la lista de archivos que sw.js guarda para jugar sin internet y revisa
// que el sitio esté completo.
//
//   node herramientas/generar-sw.js              → actualiza el bloque generado de sw.js
//   node herramientas/generar-sw.js --verificar  → solo revisa (para antes de publicar)
//
// Revisa además que cada página tenga lo de la app instalable (manifest e
// íconos) y que todo lo que una página carga (src, href) exista. Termina con
// "TODO BIEN" o con la lista de problemas (y sale con error).
//
// Correrlo después de agregar, renombrar o borrar una página, un script, un
// estilo o una imagen. Si no se corre, el sitio funciona igual con internet,
// pero lo nuevo no queda guardado para usar sin internet hasta abrirlo una vez.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const RAIZ = path.join(__dirname, "..");
const SW = path.join(RAIZ, "sw.js");
const verificar = process.argv.includes("--verificar");
const problemas = [];

// ---- Qué se guarda ----

function listar(carpeta, extensiones, recursivo = false) {
  const dir = path.join(RAIZ, carpeta);
  if (!fs.existsSync(dir)) return [];
  const salida = [];
  for (const nombre of fs.readdirSync(dir).sort()) {
    const completo = path.join(dir, nombre);
    const relativo = carpeta ? `${carpeta}/${nombre}` : nombre;
    if (fs.statSync(completo).isDirectory()) {
      if (recursivo) salida.push(...listar(relativo, extensiones, true));
    } else if (extensiones.includes(path.extname(nombre))) {
      salida.push(relativo);
    }
  }
  return salida;
}

const paginas = [...listar("", [".html"]), ...listar("juegos", [".html"]), ...listar("lecciones", [".html"])];
const archivos = [
  ...paginas,
  "manifest.webmanifest",
  ...listar("css", [".css"]),
  ...listar("js", [".js"]),
  ...listar("img", [".svg", ".png", ".jpg", ".webp"], true),
];

// La hoja de Google Fonts sale del @import de css/style.css.
const estilo = fs.readFileSync(path.join(RAIZ, "css/style.css"), "utf8");
const letras = (estilo.match(/@import url\("(https:\/\/fonts\.googleapis\.com\/[^"]+)"\)/) || [])[1] || "";
if (!letras) problemas.push("css/style.css: no encontré el @import de Google Fonts");

const version = crypto.createHash("sha1").update(JSON.stringify({ archivos, letras })).digest("hex").slice(0, 10);

const bloque = [
  "// <generado por herramientas/generar-sw.js: no editar a mano>",
  `const VERSION = "${version}";`,
  `const LETRAS_CSS = ${JSON.stringify(letras)};`,
  "const ARCHIVOS = [",
  ...archivos.map((a) => `  ${JSON.stringify(a)},`),
  "];",
  "// </generado>",
].join("\n");

const sw = fs.readFileSync(SW, "utf8");
const patron = /\/\/ <generado por herramientas\/generar-sw\.js[^\n]*\n[\s\S]*?\/\/ <\/generado>/;
if (!patron.test(sw)) {
  problemas.push("sw.js: no encontré el bloque generado");
} else {
  const nuevo = sw.replace(patron, bloque);
  if (nuevo !== sw) {
    if (verificar) problemas.push("sw.js está viejo: correr node herramientas/generar-sw.js");
    else fs.writeFileSync(SW, nuevo);
  }
}

// ---- Cada página: lo de la app y lo que carga ----

const ETIQUETAS_APP = ['rel="manifest"', 'name="theme-color"', 'rel="apple-touch-icon"', 'rel="icon"'];

for (const pagina of paginas) {
  const html = fs.readFileSync(path.join(RAIZ, pagina), "utf8");
  for (const etiqueta of ETIQUETAS_APP) {
    if (!html.includes(etiqueta)) problemas.push(`${pagina}: falta <… ${etiqueta}> en el <head> (ver «App instalable» en CLAUDE.md)`);
  }
  for (const [, valor] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:|#|javascript:)/.test(valor)) continue;
    const limpio = valor.split("#")[0].split("?")[0];
    if (!limpio) continue;
    const destino = path.normalize(path.join(path.dirname(pagina), limpio));
    if (!fs.existsSync(path.join(RAIZ, destino))) problemas.push(`${pagina}: «${valor}» no existe`);
  }
}

if (problemas.length) {
  console.log(problemas.join("\n"));
  console.log(`\n${problemas.length} problema(s)`);
  process.exit(1);
}
console.log(`${archivos.length} archivos para usar sin internet (versión ${version}).`);
console.log("TODO BIEN");
