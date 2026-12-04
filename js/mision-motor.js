// Misión del día — el motor (sin pantalla) — Aprende con Ana Isabella
// Arma los 5 retos del día con lo que ya tienen otros juegos: una tabla de
// multiplicar (de las que le cuestan, si jugó Tablas), una palabra en inglés,
// una adivinanza, una palabra en portugués y una cuenta. Al final, el chiste
// del día. También calcula la racha.
//
// Todo sale de la FECHA: el mismo día da la misma misión aunque recargue la
// página, y otro día da otra. Las listas se recorren en un orden mezclado
// que no repite hasta dar la vuelta (como el problema del día del ajedrez).
//
// Puro: no toca la pantalla ni el navegador. Lo que viene de Tablas
// (`aprende:tablas`) se pasa como argumento. Se prueba con
// `node herramientas/probar-mision.js`.

const Mision = (() => {
  // Los datos de los otros juegos: en el navegador ya están cargados (sus
  // <script> van antes); en Node se piden con require. Se buscan recién al
  // armar una misión: la portada carga este archivo solo para la racha, sin
  // los datos.
  let D = null;
  let PALABRAS_EN = null;
  let PALABRAS_PT = null;
  function datos() {
    if (D) return D;
    const enNode = typeof window === "undefined" && typeof require === "function";
    D = enNode
      ? { ...require("./ingles-datos.js"), ...require("./portugues-unidades.js"), ...require("./chistes-datos.js") }
      : { TEMAS, UNIDADES_PT, ADIVINANZAS, CHISTES };
    PALABRAS_EN = Object.entries(D.TEMAS).flatMap(([tema, t]) => t.palabras.map((p) => ({ ...p, tema })));
    // Palabras de las unidades con vocabulario (no las conversaciones), menos
    // las que se escriben igual en los dos idiomas (azul, por favor…).
    PALABRAS_PT = D.UNIDADES_PT.flatMap((u) => (u.palabras || []).map((p) => ({ ...p, unidad: u.id }))).filter(
      (p) => sinAcentos(p.pt) !== sinAcentos(sentido(p.es))
    );
    return D;
  }

  const RETOS = 5;
  const DOMINADA = 3; // igual que js/tablas.js: desde esta caja ya la sabe

  // ---- Fechas (siempre la hora del aparato, nunca UTC) ----

  const dosCifras = (n) => String(n).padStart(2, "0");
  const fechaDe = (d) => `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;
  function desdeFecha(fecha) {
    const [a, m, d] = fecha.split("-").map(Number);
    return new Date(a, m - 1, d, 12); // al mediodía: ningún cambio de hora lo mueve de día
  }
  function sumarDias(fecha, n) {
    const d = desdeFecha(fecha);
    d.setDate(d.getDate() + n);
    return fechaDe(d);
  }
  const hoy = () => fechaDe(new Date());
  // Número del día (1, 2, 3… seguidos): sale de la fecha, sin zona horaria.
  function numeroDeDia(fecha) {
    const [a, m, d] = fecha.split("-").map(Number);
    return Math.round(Date.UTC(a, m - 1, d) / 86400000);
  }

  // ---- Azar con semilla ----

  function semillaDe(texto) {
    let h = 2166136261;
    for (const c of texto) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
    return h;
  }
  function azarCon(semilla) {
    let s = semilla >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mezclar(lista, azar) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }
  // El elemento del día n: cada "vuelta" a la lista tiene su propio orden
  // mezclado, así no se repite ninguno hasta usarlos todos.
  function ordenDeVuelta(largo, etiqueta, vuelta) {
    const orden = mezclar(
      Array.from({ length: largo }, (_, i) => i),
      azarCon(semillaDe(`${etiqueta}:${vuelta}`))
    );
    // Que el primero de esta vuelta no sea el último de la anterior (si no,
    // saldría dos días seguidos).
    const anterior = mezclar(
      Array.from({ length: largo }, (_, i) => i),
      azarCon(semillaDe(`${etiqueta}:${vuelta - 1}`))
    );
    if (largo > 1 && orden[0] === anterior[largo - 1]) [orden[0], orden[1]] = [orden[1], orden[0]];
    return orden;
  }
  function delCiclo(lista, n, etiqueta) {
    const vuelta = Math.floor(n / lista.length);
    return lista[ordenDeVuelta(lista.length, etiqueta, vuelta)[n % lista.length]];
  }

  // 3 trampas distintas entre sí y de la respuesta (en orden de preferencia).
  // `clave` dice cuándo dos son "la misma" (en portugués: el mismo sentido).
  function tresTrampas(respuesta, candidatas, clave = (x) => x) {
    const vistas = new Set([clave(respuesta)]);
    const salida = [];
    for (const c of candidatas) {
      if (vistas.has(clave(c))) continue;
      vistas.add(clave(c));
      salida.push(c);
      if (salida.length === 3) break;
    }
    return salida;
  }

  // Arma el reto con las 4 opciones mezcladas.
  function conOpciones(reto, respuesta, trampas, azar) {
    const opciones = mezclar([respuesta, ...trampas], azar);
    return { ...reto, opciones, correcta: opciones.indexOf(respuesta) };
  }

  // ---- Los retos ----

  // Sin datos de Tablas: de la del 3 a la del 9 (las del 2 y el 10 son muy
  // fáciles para un reto del día).
  const COMBINACIONES = (() => {
    const lista = [];
    for (let a = 3; a <= 9; a++) for (let b = a; b <= 9; b++) lista.push([a, b]);
    return lista;
  })();

  // Una multiplicación: de las que le cuestan (caja baja en Tablas) si hay;
  // si no, una de todas en orden del ciclo.
  function retoTabla(n, azar, tablas) {
    const flojas = Object.entries(tablas && typeof tablas === "object" ? tablas : {})
      .map(([clave, v]) => ({ m: /^(\d+)x(\d+)$/.exec(clave), caja: v && typeof v.caja === "number" ? v.caja : -1 }))
      .filter(({ m, caja }) => m && caja >= 0 && caja < DOMINADA && +m[1] >= 2 && +m[2] <= 10)
      .sort((x, y) => x.caja - y.caja || x.m[0].localeCompare(y.m[0]));
    let a;
    let b;
    let deLasQueCuestan = false;
    if (flojas.length) {
      const masBaja = flojas.filter((f) => f.caja === flojas[0].caja);
      const elegida = masBaja[n % masBaja.length].m;
      [a, b] = [+elegida[1], +elegida[2]];
      deLasQueCuestan = true;
    } else {
      [a, b] = delCiclo(COMBINACIONES, n, "tablas");
    }
    if (azar() < 0.5) [a, b] = [b, a];
    const r = a * b;
    const trampas = tresTrampas(
      r,
      [...mezclar([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b], azar), r + 10, r - 10, r + 1, r - 1].filter((x) => x > 0)
    );
    return conOpciones(
      {
        tipo: "tabla",
        etiqueta: "🧮 Tablas de multiplicar",
        pregunta: `${a} × ${b} = ?`,
        despues: `${a} × ${b} = ${r}${deLasQueCuestan ? " · Esta te estaba costando en Tablas. ¡Practícala!" : ""}`,
      },
      String(r),
      trampas.map(String),
      azar
    );
  }

  function retoIngles(n, azar) {
    const p = delCiclo(PALABRAS_EN, n, "ingles");
    const delTema = D.TEMAS[p.tema].palabras.filter((x) => x.en !== p.en).map((x) => x.en);
    const trampas = tresTrampas(p.en, mezclar(delTema, azar));
    return conOpciones(
      {
        tipo: "ingles",
        etiqueta: "🗣️ Inglés",
        pregunta: "What is it? ¿Cómo se dice en inglés?",
        dibujo: { emoji: p.emoji, color: p.color, texto: p.texto },
        despues: `${p.en} = ${p.es}`,
        voz: { texto: p.en, idioma: "en" },
      },
      p.en,
      trampas,
      azar
    );
  }

  function retoAdivinanza(n, azar) {
    const a = delCiclo(D.ADIVINANZAS, n, "adivinanza");
    return conOpciones(
      {
        tipo: "adivinanza",
        etiqueta: "🤔 Adivinanza",
        versos: a.texto,
        escondida: a.escondida || [],
        emoji: a.emoji,
        despues: `¡Es ${a.respuesta}!`,
      },
      a.respuesta,
      a.trampas.slice(0, 3),
      azar
    );
  }

  // "hola (entre amigos)" y "hola" significan lo mismo: no pueden ser
  // respuesta y trampa a la vez.
  const sentido = (es) => es.replace(/\s*\(.*?\)\s*/g, " ").trim().toLowerCase();
  const sinAcentos = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function retoPortugues(n, azar) {
    const p = delCiclo(PALABRAS_PT, n, "portugues");
    const distinta = (x) => sentido(x.es) !== sentido(p.es);
    const deLaUnidad = PALABRAS_PT.filter((x) => x.unidad === p.unidad && distinta(x)).map((x) => x.es);
    const otras = PALABRAS_PT.filter((x) => x.unidad !== p.unidad && distinta(x)).map((x) => x.es);
    const trampas = tresTrampas(p.es, [...mezclar(deLaUnidad, azar), ...mezclar(otras, azar)], sentido);
    return conOpciones(
      {
        tipo: "portugues",
        etiqueta: "🇧🇷 Portugués",
        pregunta: `¿Qué significa «${p.pt}»?`,
        despues: `${p.pt} = ${p.es}`,
        voz: { texto: p.pt, idioma: "pt" },
      },
      p.es,
      trampas,
      azar
    );
  }

  const entre = (azar, min, max) => min + Math.floor(azar() * (max - min + 1));

  // Una cuenta de cabeza: suma con llevada, resta pidiendo prestado o el
  // número que falta. Las trampas son los errores de siempre.
  function retoCuenta(n, azar) {
    const tipo = ["suma", "resta", "falta"][n % 3];
    let pregunta;
    let r;
    let errores;
    if (tipo === "suma") {
      let a;
      let b;
      do {
        a = entre(azar, 15, 79);
        b = entre(azar, 12, 99 - a);
      } while ((a % 10) + (b % 10) < 10);
      r = a + b;
      pregunta = `${a} + ${b} = ?`;
      errores = [r - 10, r + 10, r - 1, r + 1, r + 2]; // r − 10: se olvidó de llevar
    } else if (tipo === "resta") {
      let a;
      let b;
      do {
        a = entre(azar, 41, 98);
        b = entre(azar, 12, a - 12);
      } while (a % 10 >= b % 10);
      r = a - b;
      // Restar el chico del grande en las unidades (en vez de pedir prestado).
      const alReves = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + ((b % 10) - (a % 10));
      pregunta = `${a} − ${b} = ?`;
      errores = [alReves, r + 10, r - 10, r + 1, r - 1];
    } else {
      const x = entre(azar, 12, 48);
      const b = entre(azar, 11, 49);
      r = x;
      pregunta = `□ + ${b} = ${x + b}`;
      errores = [x + 2 * b, x + 10, x - 10, x + 1, x - 1]; // x + 2b: sumó en vez de restar
    }
    const trampas = tresTrampas(r, errores.filter((e) => e > 0));
    return conOpciones(
      { tipo: "cuenta", etiqueta: "➕ Cuenta rápida", pregunta, despues: pregunta.replace("?", String(r)).replace("□", `${r}`) },
      String(r),
      trampas.map(String),
      azar
    );
  }

  // ---- La misión completa ----

  function delDia(fecha, { tablas } = {}) {
    datos();
    const n = numeroDeDia(fecha);
    const azar = azarCon(semillaDe(`mision:${fecha}`));
    const retos = [
      retoCuenta(n, azar),
      retoIngles(n, azar),
      retoAdivinanza(n, azar),
      retoPortugues(n, azar),
      retoTabla(n, azar, tablas),
    ];
    return { fecha, retos: mezclar(retos, azar), chiste: delCiclo(D.CHISTES, n, "chiste") };
  }

  // Terminar la misión siempre da al menos 1 estrella (lo que importa es
  // hacerla todos los días). 3 estrellas permiten un error.
  function estrellas(aciertos, total = RETOS) {
    const fallos = total - aciertos;
    if (fallos <= 1) return 3;
    if (fallos <= 2) return 2;
    return 1;
  }

  // ---- Racha: días seguidos con la misión hecha ----
  // `dias` = { "AAAA-MM-DD": estrellas }. Sigue viva si la hizo hoy o ayer
  // (hoy todavía puede hacerla).

  const hecha = (dias, fecha) => Number((dias || {})[fecha]) > 0;

  function racha(dias, fecha = hoy()) {
    let d = hecha(dias, fecha) ? fecha : sumarDias(fecha, -1);
    let cuenta = 0;
    while (hecha(dias, d)) {
      cuenta++;
      d = sumarDias(d, -1);
    }
    return cuenta;
  }

  function mejorRacha(dias) {
    const fechas = Object.keys(dias || {})
      .filter((f) => /^\d{4}-\d{2}-\d{2}$/.test(f) && hecha(dias, f))
      .sort();
    let mejor = 0;
    let actual = 0;
    let anterior = null;
    for (const f of fechas) {
      actual = anterior && sumarDias(anterior, 1) === f ? actual + 1 : 1;
      mejor = Math.max(mejor, actual);
      anterior = f;
    }
    return mejor;
  }

  // Los últimos 7 días (el último es hoy), para dibujar la semana.
  function semana(dias, fecha = hoy()) {
    const LETRAS = ["D", "L", "M", "M", "J", "V", "S"];
    const salida = [];
    for (let i = 6; i >= 0; i--) {
      const f = sumarDias(fecha, -i);
      salida.push({ fecha: f, letra: LETRAS[desdeFecha(f).getDay()], hecha: hecha(dias, f), esHoy: i === 0 });
    }
    return salida;
  }

  return { RETOS, delDia, estrellas, racha, mejorRacha, semana, hecha, hoy, fechaDe, sumarDias };
})();

if (typeof module !== "undefined") module.exports = Mision;
