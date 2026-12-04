// Resumen para papá — el motor (sin pantalla) — Aprende con Ana Isabella
// Junta lo que el sitio guarda en el aparato y arma el resumen de la semana:
// qué jugó, dónde le cuesta, en qué se equivocó, lo que va bien y lo que no
// probó. Puro: todo entra como argumento (lo prueba
// herramientas/probar-resumen.js); la pantalla es js/resumen.js.
//
// Entradas (lo que hay en localStorage, ya leído):
//   actividad: "aprende:actividad" (comun.js: día por día, solo 4 semanas)
//   progreso:  "aprende:progreso"  (mejores estrellas, desde siempre)
//   tablas:    "aprende:tablas"    (cajas de cada multiplicación)
//   mision:    "aprende:mision"    ({ fecha: estrellas })
//   ajedrez:   "aprende:ajedrez-diario" ({ dia, racha })
//   catalogo:  [{ juego, nombre, ruta, max }] (sale de las tarjetas de index.html)
//   hoy:       "AAAA-MM-DD" (fecha del aparato)

const Resumen = (() => {
  const DIAS = 7;
  const DOMINADA = 3; // como js/tablas.js
  // Multiplicaciones distintas de Tablas (del 2 al 10, × 1 a 10; 3×7 = 7×3).
  const TOTAL_TABLAS = 54;

  const dosCifras = (n) => String(n).padStart(2, "0");
  const fechaDe = (d) => `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;
  function sumarDias(fecha, n) {
    const [a, m, d] = fecha.split("-").map(Number);
    const x = new Date(a, m - 1, d, 12);
    x.setDate(x.getDate() + n);
    return fechaDe(x);
  }
  const diaSemana = (fecha) => {
    const [a, m, d] = fecha.split("-").map(Number);
    return ["D", "L", "M", "M", "J", "V", "S"][new Date(a, m - 1, d, 12).getDay()];
  };
  const num = (x) => Number(x) || 0;
  const obj = (x) => (x && typeof x === "object" ? x : {});

  // Nombres legibles de los niveles guardados (facil → Fácil, tabla-7 → Tabla del 7).
  const NIVELES = { facil: "Fácil", intermedio: "Intermedio", medio: "Medio", dificil: "Difícil", experto: "Experto", repaso: "Repaso", dia: "" };
  function nombreNivel(nivel) {
    if (nivel in NIVELES) return NIVELES[nivel];
    const tabla = /^tabla-(\d+)$/.exec(nivel);
    if (tabla) return `Tabla del ${tabla[1]}`;
    const t = String(nivel).replace(/[-_]/g, " ");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  // Racha de días seguidos hasta hoy (o hasta ayer, si hoy todavía no).
  function racha(hechos, hoy) {
    let d = hechos.has(hoy) ? hoy : sumarDias(hoy, -1);
    let n = 0;
    while (hechos.has(d)) {
      n++;
      d = sumarDias(d, -1);
    }
    return n;
  }

  function calcular({ actividad, progreso, tablas, mision, ajedrez, catalogo, hoy }) {
    actividad = obj(actividad);
    progreso = obj(progreso);
    tablas = obj(tablas);
    mision = obj(mision);
    ajedrez = obj(ajedrez);
    catalogo = Array.isArray(catalogo) ? catalogo : [];
    const porJuego = new Map(catalogo.map((c) => [c.juego, c]));
    const porRuta = new Map(catalogo.map((c) => [c.ruta, c]));
    const nombre = (juego) => (porJuego.get(juego) || {}).nombre || juego;

    // ---- Los últimos 7 días (el último es hoy) y los 7 de antes ----
    const fechas = Array.from({ length: DIAS }, (_, i) => sumarDias(hoy, i - (DIAS - 1)));
    const anteriores = Array.from({ length: DIAS }, (_, i) => sumarDias(hoy, i - 2 * DIAS + 1));

    const juegos = new Map(); // juego → totales de la semana
    const total = (juego) => {
      if (!juegos.has(juego)) juegos.set(juego, { juego, nombre: nombre(juego), partidas: 0, abiertas: 0, estrellas: 0, bajas: 0, niveles: {}, fallos: {} });
      return juegos.get(juego);
    };

    const dias = fechas.map((fecha) => {
      const dia = obj(actividad[fecha]);
      let partidas = 0;
      let abiertas = 0;
      for (const [juego, r0] of Object.entries(obj(dia.juegos))) {
        const r = obj(r0);
        const t = total(juego);
        t.partidas += num(r.partidas);
        t.estrellas += num(r.estrellas);
        t.bajas += num(r.bajas);
        partidas += num(r.partidas);
        for (const [nivel, n0] of Object.entries(obj(r.niveles))) {
          const n = obj(n0);
          const tn = (t.niveles[nivel] = t.niveles[nivel] || { partidas: 0, bajas: 0, mejor: 0 });
          tn.partidas += num(n.partidas);
          tn.bajas += num(n.bajas);
          tn.mejor = Math.max(tn.mejor, num(n.mejor));
        }
        for (const [cosa, veces] of Object.entries(obj(r.fallos))) t.fallos[cosa] = (t.fallos[cosa] || 0) + num(veces);
      }
      for (const [ruta, veces] of Object.entries(obj(dia.abiertas))) {
        abiertas += num(veces);
        const c = porRuta.get(ruta);
        if (c) total(c.juego).abiertas += num(veces);
      }
      return { fecha, letra: diaSemana(fecha), partidas, abiertas, jugo: partidas + abiertas > 0, esHoy: fecha === hoy };
    });

    const partidasAntes = anteriores.reduce(
      (s, f) => s + Object.values(obj(obj(actividad[f]).juegos)).reduce((x, r) => x + num(obj(r).partidas), 0),
      0
    );

    // A qué jugó: por partidas y después por veces que abrió.
    const jugados = [...juegos.values()]
      .filter((j) => j.partidas + j.abiertas > 0)
      .sort((a, b) => b.partidas - a.partidas || b.abiertas - a.abiertas || a.nombre.localeCompare(b.nombre));

    // ---- Dónde le cuesta ----
    // Se mira lo que JUGÓ y le salió mal, no un nivel que probó una vez:
    // - un nivel con 2+ partidas esta semana y la mitad o más de 1 estrella;
    // - un juego con 3+ partidas y la mitad o más de 1 estrella.
    const leCuesta = [];
    for (const j of jugados) {
      if (j.juego === "mision") continue; // la misión va aparte
      const niveles = Object.entries(j.niveles)
        .filter(([, n]) => n.partidas >= 2 && n.bajas * 2 >= n.partidas)
        .map(([nivel, n]) => ({ nivel: nombreNivel(nivel), partidas: n.partidas, bajas: n.bajas, mejor: n.mejor }));
      if (niveles.length) {
        leCuesta.push({ juego: j.juego, nombre: j.nombre, niveles });
      } else if (j.partidas >= 3 && j.bajas * 2 >= j.partidas) {
        leCuesta.push({ juego: j.juego, nombre: j.nombre, niveles: [], partidas: j.partidas, bajas: j.bajas });
      }
    }

    // En qué se equivocó: lo más repetido de cada juego.
    const equivocaciones = jugados
      .map((j) => ({
        juego: j.juego,
        nombre: j.nombre,
        cosas: Object.entries(j.fallos)
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
          .slice(0, 6),
      }))
      .filter((x) => x.cosas.length);

    // Tablas que todavía no domina (de siempre, no solo esta semana).
    const tablasFlojas = Object.entries(tablas)
      .map(([clave, v]) => ({ m: /^(\d+)x(\d+)$/.exec(clave), caja: num(obj(v).caja), fallos: num(obj(v).fallos) }))
      .filter((x) => x.m && x.caja < DOMINADA && x.fallos > 0)
      .sort((a, b) => a.caja - b.caja || b.fallos - a.fallos)
      .slice(0, 8)
      .map((x) => ({ multiplicacion: `${x.m[1]} × ${x.m[2]}`, caja: x.caja, fallos: x.fallos }));
    const tablasDominadas = Object.values(tablas).filter((v) => num(obj(v).caja) >= DOMINADA).length;

    // ---- Lo que va bien ----
    const estrellasDe = (juego) => Object.values(obj(progreso[juego])).reduce((s, n) => s + num(n), 0);
    const completos = catalogo.filter((c) => c.max > 0 && estrellasDe(c.juego) >= c.max).map((c) => c.nombre);
    const tresEstrellas = [];
    for (const j of jugados) {
      if (j.juego === "mision") continue;
      for (const [nivel, n] of Object.entries(j.niveles)) {
        if (n.mejor >= 3) tresEstrellas.push(`${j.nombre}${nombreNivel(nivel) ? ` · ${nombreNivel(nivel)}` : ""}`);
      }
    }

    // ---- Lo que todavía no probó (sin estrellas nunca y sin abrirlo en 4 semanas) ----
    const abiertoAlgunaVez = new Set();
    for (const dia of Object.values(actividad)) {
      for (const ruta of Object.keys(obj(obj(dia).abiertas))) {
        const c = porRuta.get(ruta);
        if (c) abiertoAlgunaVez.add(c.juego);
      }
      for (const juego of Object.keys(obj(obj(dia).juegos))) abiertoAlgunaVez.add(juego);
    }
    const sinProbar = catalogo
      .filter((c) => c.max > 0 && estrellasDe(c.juego) === 0 && !abiertoAlgunaVez.has(c.juego))
      .map((c) => ({ juego: c.juego, nombre: c.nombre, ruta: c.ruta }));

    // ---- Misión y ajedrez ----
    const conMision = new Set(Object.keys(mision).filter((f) => num(mision[f]) > 0));
    const ajedrezVivo = ajedrez.dia === hoy || ajedrez.dia === sumarDias(hoy, -1);

    // Desde cuándo hay registro día por día (antes solo hay estrellas).
    const conRegistro = Object.keys(actividad).filter((f) => /^\d{4}-\d{2}-\d{2}$/.test(f)).sort();

    return {
      hoy,
      dias,
      diasJugados: dias.filter((d) => d.jugo).length,
      partidas: dias.reduce((s, d) => s + d.partidas, 0),
      partidasAntes,
      jugados,
      leCuesta,
      equivocaciones,
      tablasFlojas,
      tablasDominadas,
      totalTablas: TOTAL_TABLAS,
      completos,
      tresEstrellas,
      sinProbar,
      mision: {
        racha: racha(conMision, hoy),
        semana: fechas.filter((f) => conMision.has(f)).length,
        hoy: conMision.has(hoy),
      },
      ajedrez: { racha: ajedrezVivo ? num(ajedrez.racha) : 0, hoy: ajedrez.dia === hoy },
      totalEstrellas: Object.keys(progreso).reduce((s, j) => s + estrellasDe(j), 0),
      registroDesde: conRegistro[0] || null,
    };
  }

  return { calcular, nombreNivel, sumarDias, TOTAL_TABLAS };
})();

if (typeof module !== "undefined") module.exports = Resumen;
