# CLAUDE.md — aprende-con-ana-isabella

## Sobre este proyecto
Repositorio **público** e independiente (no forma parte de `ivan-workspace`),
enfocado en Ana Isabella (8-10 años). Es un **hub de juegos educativos
interactivos y divertidos** para que aprenda jugando.

Producción: https://aprende-con-ana-isabella.pages.dev (Cloudflare Pages,
deploy automático en cada push a `main`; build output = raíz `/`).

## Enfoque de diseño (importante)
Inspirado en https://www.synthesis.com/ — aprendizaje **gamificado**: todo se
presenta como JUEGO, tono cálido y alentador, puntos, niveles y celebraciones.

**Estilo visual (oct-2026): libro ilustrado / cuaderno, que NO parezca hecho
con IA.** Ivan lo pidió explícitamente. Reglas:
- Papel cuadriculado de fondo, contornos "de tinta" (`--tinta`) y sombras
  sólidas desplazadas tipo sticker (`--sombra-tinta`). Nada de sombras difusas.
- Colores planos de la paleta de `:root` (mostaza, naranja, teal, pasteles
  `.color-*`). **Sin degradados** y sin la paleta "Flat UI" (#6c5ce7,
  #00b894, #fdcb6e…), que es lo que delataba el diseño genérico.
- Letras: Grandstander (títulos y botones) y Andika (texto, hecha para
  niños que aprenden a leer), desde Google Fonts.
- Emojis solo como contenido del juego (banderas, dibujos de inglés, etc.),
  no como decoración de títulos, botones o encabezados. Los íconos de la
  página de inicio son SVG dibujados en `img/iconos/`.
- **Mascota: Capi, la capibara** (`img/capibara.svg`, con su mandarina en la
  cabeza). `js/comun.js` la pone sola en el encabezado de cada página y la
  hace saltar al terminar una partida; una página puede evitarlo con
  `data-sin-mascota` en el `<header>`. En el ajedrez es la profe y también
  la **rival** de las partidas, en 4 niveles (ver «Niveles de Capi» abajo):
  Noob con cáscara de huevo, Semi-Pro, Pro con lentes y Hacker con lentes
  oscuros y unos y ceros.
- Pie de página: "Hecho a mano por papá, para Ana Isabella."

## Stack técnico
- HTML/CSS/JS puro, sin build ni frameworks. Debe abrirse directo en el
  navegador o servirse con GitHub Pages / Cloudflare Pages.
- Dependencias externas: imágenes de banderas (flagcdn.com) y las dos
  letras de Google Fonts (que la app guarda para usar sin internet; ver
  «App instalable»).
- Única parte con servidor: el ajedrez **en línea** (Pages Functions en
  `functions/api/partida/` + la D1 `aprende-partidas`, binding `DB` en
  `wrangler.toml`; esquema en `migraciones/`, se aplica con
  `npx wrangler d1 migrations apply aprende-partidas --remote`). Para
  probarlo local: `npx wrangler pages dev --port=8796` (config
  `ana-wrangler`). El resto del sitio sigue funcionando sin servidor.

## Reglas y convenciones
- Público siempre: **nunca** incluir datos personales sensibles, fotos,
  ubicación, escuela, apellidos completos, su edad exacta, ni nada que
  identifique a Ana Isabella más allá de su nombre de pila. (En oct-2026 se
  quitó "Eu tenho nove anos" del curso de portugués por eso.)
- Contenido y comentarios en español, con lenguaje simple y cercano para
  una niña de 8 a 10 años.
- Cada juego/lección es autocontenido: una página (en `juegos/` o
  `lecciones/`) + un script en `js/`. No introducir frameworks ni build steps
  salvo que el contenido lo amerite claramente.
- Priorizar lo visual, lo interactivo y lo divertido sobre el texto largo.

## Capa común de los juegos (`js/comun.js`)
Todas las páginas cargan `js/comun.js` **antes** del script del juego. Expone
el objeto `Aprende`:
- `Aprende.silenciado()` — si está en 🔇 (la voz del juego de inglés también lo respeta).
- `Aprende.sonido.acierto() / error() / clic() / paso() / victoria() /
  boing() / gracioso()` —
  sonidos sintetizados con Web Audio (sin archivos). El botón 🔊/🔇 se agrega
  solo al encabezado y recuerda la preferencia.
- `Aprende.efecto.rebote(el) / sacudir(el)` y `Aprende.confeti()` (respetan
  "reducir movimiento").
- `Aprende.estrellasPorAciertos(aciertos, total)` y `Aprende.textoEstrellas(n)`.
- `Aprende.finDePartida(juego, nivel, estrellas)` — al terminar: guarda el
  récord (solo si mejora), celebra y muestra `#fin-record` si hubo récord.

El progreso vive en `localStorage` (`aprende:progreso` = mejores estrellas por
juego y nivel). Es solo del navegador de quien juega: no viaja entre
dispositivos y se pierde si se borran los datos del sitio.

**Juego nuevo**: cargar `comun.js`, poner `<p id="fin-record" class="fin-record"
hidden>` en la pantalla final, llamar `Aprende.finDePartida(...)`, y en
`index.html` poner su tarjeta **dentro de la materia que le toca** (ver
«Portada» abajo) con `data-juego` + `data-max` (estrellas máximas) y un
`<span class="progreso-card">` — `js/inicio.js` pinta el progreso. Copiar
el `<head>` de otra página (trae las etiquetas de la app) y correr
`node herramientas/generar-sw.js` para que el juego también funcione sin
internet. `finDePartida` también anota la partida para el resumen de papá;
si el juego sabe en qué se equivocó (una palabra, una regla), que llame
`Aprende.anotarFallos("juego", ["cosa corta", …])` al terminar.

**Registro de actividad** (`aprende:actividad`, dic-2026, en `comun.js`): día
por día, las páginas de `juegos/` y `lecciones/` que se abrieron
(`abiertas`, por ruta) y por juego las partidas, estrellas, `bajas` (partidas
de 1 ⭐ o menos), cada nivel y los `fallos` ({cosa: veces}, máx. 40 por juego
y día). Lo anotan `finDePartida` (todos los juegos), `Aprende.anotarPartida`
(la Misión, que no suma estrellas) y `Aprende.anotarFallos` (hoy: Tablas
«3 × 7», Inglés «dog = perro», Ortografía la regla, Ciencias la pregunta y
la Misión el tipo de reto). Solo las últimas **4 semanas**; fecha del aparato
(nunca UTC); todo dentro de try/catch para que nunca rompa un juego.
`progreso.html` lo lleva y lo junta quedándose con el **mayor** de cada
contador (`combinarMaximos`), así cargar dos veces el mismo código no suma
dos veces. No se anota el tiempo jugado (no se pidió).

**App instalable y sin internet** (dic-2026): `manifest.webmanifest` +
`sw.js` (service worker, lo registra `comun.js` solo en http/https; abriendo
los archivos directo no hace nada). En la tablet se instala como app con el
ícono de Capi (`img/app/`: `icono.svg` y sus PNG, que salen de
`sh herramientas/generar-iconos.sh`, con Chrome sin ventana y `sips`). La
portada muestra «Pon a Capi en la pantalla de inicio» solo si se puede:
botón de Chrome/Android o los pasos de Safari en iPad/iPhone.
- **Primero la red**: con internet todo se ve como antes (cada push se ve
  al recargar) y cada respuesta se guarda; sin internet, o si la red tarda
  más de 4 s, sale la copia guardada. Al instalarse baja las 19 páginas y
  todo lo que cargan (~1 MB) más las letras de Google Fonts (solo latin y
  latin-ext). Sin internet funciona todo menos las **banderas** (imágenes de
  flagcdn.com, no se guardan) y el **ajedrez en línea** (`/api/`, nunca pasa
  por el caché). La voz 🔊 es la del aparato: sin internet depende de cada
  uno (no se probó). Probado sin internet en Chromium con `ana-wrangler`
  (dic-2026); en un iPad o Android de verdad, todavía no.
- Cloudflare redirige `/juegos/x.html` → `/juegos/x` (308): el caché guarda
  las páginas sin `.html` y una respuesta redirigida se guarda limpia (si
  no, el navegador no la acepta para abrir una página). Por eso se prueba
  con `ana-wrangler` (que redirige igual), no con `ana-static`.
- **La lista de archivos (`ARCHIVOS` en `sw.js`) es generada**: después de
  agregar, renombrar o borrar una página, script, estilo o imagen, correr
  `node herramientas/generar-sw.js`. Con `--verificar` (antes de publicar,
  como las otras pruebas) revisa que la lista esté al día, que cada página
  tenga las etiquetas de la app en el `<head>` (manifest, theme-color,
  icon, apple-touch-icon: **copiarlas en cada página nueva**) y que todo lo
  que cargan las páginas exista.
- En el iPad la app instalada guarda sus datos aparte de Safari: puede abrir
  sin estrellas; se pasan con «Lleva tus estrellas».

**Portada** (`index.html`, dic-2026): arriba «Tu misión de hoy» (ver Misión
del día), «Tus tareas», después «Sigue
donde te quedaste» y los juegos por materia, cada una un `<section
class="materia">` con su `.juegos-hub`: Números (números, tablas,
fracciones, alcancía), Lectura y escritura (cuentos, lectura, chistes,
ortografía), Idiomas (inglés, portugués), El mundo y la ciencia (geografía,
banderas, ciencias), Robots y
tecnología (robot, robótica, videos) y Juegos de mente (ajedrez, memoria).
Las tarjetas son filas (ícono, nombre, descripción, estrellas y una
flecha): 1 columna en el celular (sin la descripción) y 2 en la tablet y la
compu. Con tarjetas altas la portada medía ~6.200px en el celular; así,
~3.300. «Sigue donde te quedaste»: `comun.js` anota cada página de
`juegos/` o `lecciones/` que se abre en `aprende:recientes` ({ruta: fecha},
solo en ese aparato: `progreso.html` no lo lleva) y `js/inicio.js` copia
ahí las tarjetas de los 3 últimos juegos (Mis tareas no, ya está arriba).
`Aprende.ruta(url)` compara sin `.html`, porque en producción Cloudflare
quita la extensión (`/juegos/ajedrez.html` → 308 → `/juegos/ajedrez`) y en
local no.

## Estado actual
- "Robot Programador" (`lecciones/leccion-01-que-es-programar.html` +
  `js/leccion-01.js`, la URL se mantuvo): 8 niveles con rocas, se desbloquean
  en orden (6–8 son laberintos de un solo camino de 16 instrucciones); el programa se ve como fichas que se iluminan al ejecutarse; las
  estrellas comparan las instrucciones usadas con el camino más corto
  (búsqueda en anchura). Su tablero usa `.tablero-robot` (no `.tablero`, que
  es el de Memoria). Flechas del teclado, Enter y Borrar también funcionan.
- Juego "Banderas del mundo" completo: 3 niveles (fácil/intermedio/difícil),
  quiz de opción múltiple, puntaje y pantalla final. Vive en
  `juegos/banderas-del-mundo.html` + `js/banderas.js`. Las banderas se cargan
  como imágenes desde flagcdn.com (única dependencia externa; requiere
  internet). Si se quiere 100% offline, habría que descargar los SVG/PNG al
  repo.
- Juego "Números mágicos" (matemáticas) completo: 3 niveles, teclado numérico
  en pantalla, objetos para contar en el nivel fácil (manipulativos visuales),
  racha 🔥 con bono de puntos, y pantalla final con estrellas. Vive en
  `juegos/numeros-magicos.html` + `js/numeros.js`. Fácil = sumas/restas con
  dibujos; Intermedio = +/-/×; Difícil = +/-/×/÷ (divisiones exactas).
- Juego "Memoria de perritos" completo: 3 niveles (3, 6 y 10 pares), volteo
  de cartas 3D, marcador de pares e intentos, y pantalla final con estrellas.
  Vive en `juegos/memoria-perritos.html` + `js/memoria.js`. Los perritos son
  ILUSTRACIONES SVG ORIGINALES (10 beagles caricatura con accesorios: gorro de
  fiesta, moño, lentes, flor, corona, bufanda, audífonos, gorra, enamorado,
  juguetón). NO se usa arte de Snoopy (personaje con copyright) — Ivan pidió
  "estilo Snoopy" pero al ser sitio público se hicieron perritos propios.
- Juego "Aventura de lectura" completo: 3 niveles (palabras cortas / medianas
  / largas), mecánica de ordenar fichas de letras revueltas para formar la
  palabra con pista de emoji, botón borrar, soporte de teclado físico, puntos
  y pantalla final con estrellas. Vive en `juegos/aventura-lectura.html` +
  `js/lectura.js`. Las palabras se eligen sin tildes para que las fichas
  queden limpias.
- Juego "Fracciones divertidas" completo: 3 niveles, mecánicas visuales
  (identificar la fracción coloreada, colorear una fracción tocando partes,
  comparar cuál es mayor) con pizzas (círculos) y barras SVG divididas en
  partes iguales. Vive en `juegos/fracciones-divertidas.html` +
  `js/fracciones.js`. Puntos y pantalla final con estrellas.
- **Nivel Experto** (oct-2026) en Banderas, Números, Lectura, Memoria y
  Fracciones: un cuarto botón que se abre con al menos 1 ⭐ en Difícil
  (`data-requiere="dificil"` dentro del contenedor con `data-juego`;
  `Aprende.actualizarCandados()` de `comun.js` los abre o cierra al cargar y
  al terminar cada partida). Cada juego da hasta 12 ⭐.
  - Banderas: banderas que se parecen (`GRUPOS_PARECIDOS`), y las trampas
    salen del mismo grupo.
  - Números: sumas y restas de 3 cifras, multiplicaciones 2×1, divisiones
    hasta 100 y "el número que falta" (`□ + 27 = 85`).
  - Lectura: palabras largas (con Ñ) y un botón de pista que pone la primera
    letra.
  - Memoria: 12 pares en 6 columnas con perritos "gemelos" (`GEMELOS`: misma
    forma, otro color) que confunden.
  - Fracciones: fracciones equivalentes y sumas con el mismo denominador (la
    trampa común `a+b / 2·den` siempre está entre las opciones).
- Nota CSS importante: se agregó una regla global `[hidden]{display:none
  !important}` porque una clase con `display` (ej. `.acciones`) le ganaba al
  atributo `hidden` y dejaba visible un botón que debía ocultarse.
- Juego "Inglés divertido" (`juegos/ingles-divertido.html` + `js/ingles.js`;
  el vocabulario `TEMAS` vive aparte en `js/ingles-datos.js` desde dic-2026,
  para que la Misión del día lo use sin cargar el juego):
  14 temas en vez de niveles (animales, colores, números, comida, cuerpo, mi
  mundo, acciones, ropa y, desde nov-2026, deportes, escuela, familia,
  emociones, espacio y de miedito; el progreso se guarda por tema) y el **Desafío
  final** (`desafio`): palabras de todos los temas con trampas del mismo
  tema, 4 deletreos de palabras de 5+ letras y 70 % del tiempo. Se abre con
  estrellas en 4 temas. Máximo 45 ⭐ (3 por tema + 3 del desafío). Ninguna
  palabra en inglés se repite entre temas (el desafío las mezcla). Cada partida son 10
  retos en orden creciente: ver ×3, escuchar ×3, traducir ×2, deletrear ×2.
  Cada pregunta va contra reloj con bono por rapidez. La pronunciación usa la
  voz del navegador (`speechSynthesis`, en-US); si no hay voz o está en 🔇,
  "escuchar" se convierte en "ver". Palabras de una sola palabra, sin
  espacios (por el deletreo). Colores se dibujan como muestras y números como
  cifras, no con emojis.
- "Aprende ajedrez" (`juegos/ajedrez.html`): el juego que más usa. Camino
  de 26 capítulos con Capi en secciones (`SECCIONES`): lo básico (meta,
  piezas, jaque y mate, cómo empezar, partida), estrategia: el centro (nov-2026:
  «El poder del centro» y «La batalla por el centro»), reglas especiales
  (nov-2026: comer al paso y coronar, el enroque y el rey, ahogado y
  tablas), táctica (pieza sola, tenedor,
  clavada, descubierta: paso `tactica`), mates de campeona (mates difíciles,
  mate en 2), finales (mate con dama, con torre y la regla del cuadrado: paso
  `final`) y retos (coordenadas y notación: pasos `nombrar` y `coordenadas`;
  Capi Hacker). Los capítulos con `requiere` se abren al terminar el que
  nombran. Progreso por capítulo, máximo 78 ⭐.
  - **Termómetro del centro** (`js/ajedrez-centro.js`, puro): cuánto
    controla cada color d4, e4, d5 y e5 (+1 por pieza que ataca o defiende
    cada casilla, +1 por pieza parada en ella). Con `termometro: true` en un
    paso (o el global `termometro`) el tablero muestra los dos números en
    cada casilla del centro y una barra arriba del panel. Paso `centro`:
    sirve una jugada que suba el termómetro al menos la mejor menos 1.
    Paso `batallaCentro`: 6 jugadas cada una desde el principio contra Capi
    (`rival`: tranquila o lista); al hacer ella la sexta, gana si su
    termómetro es más alto (simulado: buscando el centro gana ~90 % contra
    la tranquila y ~65 % contra la lista; moviendo al azar, ~20 % y ~5 %).
    En las partidas normales, el botón «🌡️ Centro» lo prende y lo apaga.
  - `pedirMate` avisa si la jugada es **ahogado** (Capi se burla).
  - **Práctica diaria** (arriba del camino): el **problema del día** (todos
    los días otro del banco `js/ajedrez-problemas.js`, que da la vuelta), con
    racha 🔥 en `aprende:ajedrez-diario` (sigue viva si resolvió hoy o ayer;
    la página de inicio la muestra en la tarjeta), "Otro problema" para
    practicar y el reto de coordenadas de 30 s con récord.
  - **Capi rival** (`js/capi-rival.js`): en las partidas Capi se sienta
    arriba del tablero con un globo de frases y hace muecas dibujadas en SVG
    (las mismas formas de `img/capibara.svg`): le comen un peón → sorpresa;
    caballo → lengua afuera; alfil → berrinche con vapor; torre → llanto;
    dama → llanto y se le vuela la mandarina; jaque → mareada; cuando Capi
    come algo o da jaque → lentes de sol; al perder → bandera blanca; al
    ganar → baile.
    Sonidos `Aprende.sonido.boing()` y `gracioso()` (en `comun.js`). La
    jugada de la compu espera a que termine la mueca. En el problema del día
    (y los de práctica) en los pasos `tactica` y `final` de los capítulos y en los
    capítulos «Jaque y jaque mate» (también al escapar del jaque), «Mates
    difíciles» y «Mate en 2» (`CAPITULOS_CON_RIVAL`)
    también juega con las negras: reta al abrir, se burla con la lengua si
    la jugada no es, se asusta con la jugada clave, se escapa, hace la mueca
    de la pieza que le comen y se rinde con el mate. En los finales además
    se burla cuando su rey escapa, se asusta cuando le quedan 4 casillas o
    menos (`Finales.caja`), festeja el ahogado y llora si el peón corona.
    En los demás pasos queda oculta (`prepararPaso` la esconde) y las
    reacciones no hacen nada.
  - **Elegir color** (nov-2026): antes de cada partida contra Capi (también
    el reto de la experta) elige ⚪ blancas, ⚫ negras o 🎲 a la suerte
    (`elegirColor`). Con negras el tablero se da vuelta y Capi abre
    (`turnoCapi`). `colorNina` dice con qué color juega ella; `prepararPaso`
    lo vuelve a "w", así que los capítulos siguen siendo con blancas.
  - **"¿Dónde me equivoqué?"**: al terminar una partida, revisa cada jugada a
    2 jugadas (`Busqueda.valorarJugadas`) y muestra hasta 3 momentos donde
    perdió 2+ puntos o dejó pasar un mate; en cada uno busca una jugada mejor.
  - `js/ajedrez-busqueda.js`: alfa-beta + capturas al final (quiescencia),
    contando material. `js/ajedrez-finales.js`: la defensa del rey negro y la
    pista de los finales ("la caja": achicar el espacio del rey sin ahogarlo).
  - `herramientas/generar-problemas-ajedrez.js` genera el banco: juega
    partidas entre compus principiantes y guarda posiciones con solución
    única (mate en 1, mate en 2 con 1–2 soluciones, o una táctica que gana
    2+ puntos muy por encima de las demás jugadas), con el tablero volteado
    si les tocaba a las negras. ~15 min para 100 problemas; misma semilla,
    mismo banco.
  - **Jugar con papá** (tarjeta en Práctica, `js/ajedrez-duo.js`): dos
    jugadores en el mismo aparato (antes elige ella su color —blancas, negras
    o a la suerte—; sus piezas quedan abajo y el árbitro dice «Tu turno» o
    «Turno de papá»; se pasan la tablet; deshacer y dar vuelta el tablero) o **en línea** con un código de 4 números. El servidor solo
    es cartero: guarda las jugadas en orden (`e2e4`, `e7e8q`), revisa turno,
    número de jugada y la clave secreta de cada color; las reglas las valida
    el motor en cada navegador. Se sondea cada 1,5 s. La partida en curso
    queda en `aprende:partida-en-linea`; las partidas de más de 2 días se
    borran solas. No guarda nombres ni nada personal. Debajo del tablero
    se ven las fichas que comió cada color (con la ventaja en puntos). En
    línea, deshacer es un **pedido** que el rival acepta o no (columna
    `deshacer` de la D1): vuelve a antes de la última jugada del que pidió
    (quita 2 si el rival ya contestó) y cualquier jugada lo cancela. Capi hace de árbitro
    (`CapiRival.decir`). `volteado` y `colorJugador` en `ajedrez.js` dan
    vuelta el tablero y dicen qué color se puede mover.
  - **`node herramientas/probar-ajedrez.js`** verifica todo con el motor
    (perft, cada mate y mate en 2, cada táctica con su línea y sus `buenas`,
    los finales siguiendo la pista, que las jugadas de los pasos `jugada` y
    `guion` sean legales, el termómetro contra el motor, que cada paso
    `centro` tenga una jugada que lo suba, y el banco entero). Correrlo antes de
    publicar cualquier cambio del ajedrez.
  - `js/ajedrez-motor.js`: reglas completas (jaque, enroque, al paso,
    coronación, mate/ahogado). Se valida con perft:
    `node -e 'const A=require("./js/ajedrez-motor.js");console.log(A.perft(A.desdeFEN(A.INICIAL),4))'`
    debe dar 197281. Si se toca el motor, correr perft antes de publicar.
  - `js/ajedrez.js`: contenido (`CAPITULOS`, cada paso tiene un `tipo`:
    explica, conoce, explora, estrellas, pregunta, escapa, mate, mate2,
    tactica, final, nombrar, coordenadas, jugada, guion, partida, centro,
    batallaCentro) y la compu (`elegirJugada`, heurística de 1 jugada con azar; la
    "tranquila" a veces no revisa si deja piezas colgando).
  - **Niveles de Capi** (15-nov-2026, nombres elegidos por Ana; `RIVALES` en
    `js/ajedrez.js` y `NOMBRES` en `js/capi-rival.js`). En «Juega contra Capi»
    elige entre 4, del más fácil al más difícil; `jugadaDeCapi(nivel, …)`
    reparte. Las claves internas quedaron las viejas para no perder progreso:
    `noob` (nueva: 4 de cada 10 jugadas al azar, el resto como la Semi-Pro
    distraída y sin revisar piezas colgadas; igual ve los mates en 1) →
    `tranquila` = **Semi-Pro** → `lista` = **Pro** → `experta` = **Hacker**
    (la de 2 jugadas, también el capítulo «Reto: Capi Hacker», id `experta`).
    Ganar da ⭐ / ⭐⭐ / ⭐⭐⭐ / ⭐⭐⭐. Simulado: cada nivel le gana al de abajo
    15 de 20, 19 de 20 y 8 de 8. La **experta**
    (`elegirJugadaExperta`) mira 2 jugadas (la suya y la mejor respuesta) y
    al final la mejor captura que queda; ~30 ms por jugada y le gana casi
    siempre a la "lista". Los mates en 1 y en 2 se validan con el motor, no
    con una respuesta fija: en `mate2` sirve cualquier jugada tras la que
    toda defensa deja un mate en 1, y la compu defiende con la que deja
    menos mates. Al agregar un problema, comprobar que no tenga mate en 1.
- "Robótica" (`juegos/robotica.html`), con Capi ingeniera
  (`img/capibara-ingeniera.svg`, con casco). Dos talleres de 10 niveles
  (progreso `robotica` → `robot-N` y `circuito-N`, máximo 60 ⭐):
  - Robot con sensores: programación por bloques con orientación (avanzar,
    girar), Repetir N, Repetir hasta llegar y Si hay algo adelante / si no.
    Niveles con varios tableros: el mismo programa debe funcionar en todos.
    8–10 son los difíciles: la aspiradora (repetir dentro de repetir), rodear
    rocas (varios pasos dentro del Si) y una espiral gigante. En los
    recorridos largos la animación acelera (~25 s por tablero como mucho).
  - Taller de circuitos: girar cables (recta, curva, T) e interruptores;
    focos y motores se prenden solo si están en un camino de + a −; detecta
    cortocircuitos. Serie, paralelo, y el circuito final del robot.
    Opcionales del nivel: `apagados` (focos que deben quedar apagados; hay
    pista si se prenden), `color` en un foco (`verde`/`rojo`) y `fija: true`
    en un cable que no se puede girar (se dibuja con tornillos).
  - `js/robotica-motor.js` (puro, probado en Node), `js/robotica-niveles.js`
    (datos), `js/robotica.js` (pantalla). Al cambiar un nivel, verificar que
    la solución pensada funcione, que no exista un programa más corto que el
    "reto" y que el mínimo de toques del circuito sea el real (búsqueda en
    anchura sobre los giros).
    Excepción conocida: en "Rodea las rocas" (robot 9) la fuerza bruta llega
    hasta 7 bloques sin encontrar atajos, pero existen programas raros de 8
    (barridos que encuentran la cueva). Se aceptan porque no salen por
    accidente, y el programa de 4 bloques de los niveles 6–7 ya no sirve.
    Por eso la estrella está en una cueva en medio del campo: en la orilla,
    seguir la pared con 4 bloques la resolvía.
- "Curso de portugués" (`juegos/portugues.html`): 16 unidades de portugués
  de Brasil que se desbloquean en orden (saludos, números, colores, animales,
  familia, comida, escuela, una conversación con Capi y tres difíciles:
  verbos con palabras engañosas —brincar, acordar—, días de la semana y
  clima, y pedir comida en una lanchonete; desde nov-2026: o corpo, roupas
  —calça, óculos, luvas—, futebol —time es equipo— y dos conversaciones:
  un paseo por el Pantanal con la prima Cacá del cuento y una noche de
  misterio). Las de conversación tienen
  `conversa` (y `finConversa`) en vez de palabras. Cada unidad:
  tarjetas para escuchar (con una "dica" de pronunciación), práctica de 8
  preguntas (leer / escuchar / traducir, con la palabra en español como
  trampa cuando es distinta) y armar frases. Voz `speechSynthesis` pt-BR.
  Datos en `js/portugues-unidades.js`, pantalla en `js/portugues.js`.
  Progreso `portugues` → id de la unidad, máximo 48 ⭐. La conversación usa
  el nombre de pila de Ana Isabella y sus gustos (ajedrez y robots).
- "Estudio de videos" (`juegos/videos.html`, oct-2026): curso de 7 unidades
  para hacer videos de YouTube (la idea, cuidarse en internet, el guion,
  grabar, edición, miniatura y título, subirlo con papá). Datos en
  `js/videos-unidades.js` (cada paso tiene un `tipo`: explica, pregunta,
  ordena, clasifica, escribe, set, editor, miniatura, subida, plan) y el
  motor en `js/videos.js`. Progreso `videos` → id de la unidad, máximo 21 ⭐.
  Mientras avanza, arma **su propio plan de video** (`aprende:mi-video` en
  localStorage, solo en ese aparato; se imprime con `window.print()` y el
  CSS de impresión de `.pagina-videos`). Lo que escribe se muestra siempre
  escapado (`esc`). Mensajes que no hay que perder al editar: el canal
  propio exige 13 años (se sube en el canal de papá), "contenido para
  niños" apaga los comentarios, primer video Privado o No listado, música
  libre (Biblioteca de audio), miniatura sin su cara ni datos personales.
- "Explora el mundo" (`juegos/geografia.html` + `js/geografia.js`): mapa
  SVG de verdad (Natural Earth, dominio público) en `js/mapa-mundo.js`,
  generado por `herramientas/generar-mapa.js` (proyección de Miller, nombres
  en español). Niveles: continentes (5, como en la escuela latinoamericana:
  América es uno), países famosos, capitales (lista `CAPITALES`, sin países
  con capital discutida) y experto América Latina (el mapa se acerca a la
  región; México va en América del Norte). Rusia se dibuja dos veces con
  recorte en los Urales para que la parte asiática cuente como Asia. Hay un
  modo para explorar libremente. Progreso `geografia`, máximo 12 ⭐.
- "Mi alcancía" (`juegos/alcancia.html` + `js/alcancia.js`): educación
  financiera en 4 misiones: necesidades y deseos, los tres frascos (gastar,
  ahorrar, compartir), una meta de ahorro semana a semana con tentaciones
  (estrellas por semanas: 7 o menos = 3) y el interés compuesto con un
  gráfico de barras que ella mueve (con $10 al mes al 10 % anual, el interés
  supera a lo puesto a los 13 años). Cifras de juego, no consejos de
  inversión. Progreso `alcancia`, máximo 12 ⭐.
- "Cuentos de Capi" (`juegos/cuentos.html` + `js/cuentos.js`, cuentos en
  `js/cuentos-datos.js`): 22 cuentos ORIGINALES en 3 niveles, para leer o
  escuchar (voz del navegador en español), con preguntas literales, de
  deducción, de vocabulario, de idea principal y de ordenar los hechos.
  La biblioteca los ordena por nivel; `cuentos.html#<id>` abre uno directo.
  El texto va sin HTML (la voz lo leería). «Las semillas de Sofía» vino del
  CLOO (oct-2026): ganar, no gastar por impulso, las tres cajitas, interés
  y acciones, con cifras de juego. Seis de fútbol forman una saga (el
  equipo Las Mandarinas, Capi capitana, Tula portera, Rita árbitra; datos
  reales del Mundial: 1930 Uruguay, femenino 1991 China/EE. UU.) y tres
  son «de miedito» (sombra, ático, casa del pantano): el susto siempre
  tiene explicación y terminan bien. Progreso `cuentos` → id del cuento,
  máximo 66 ⭐ (3 por cuento: al agregar uno, subir `data-max` en index.html).
- "Tablas de multiplicar" (`juegos/tablas.html` + `js/tablas.js`): repaso
  que se adapta (cajas de Leitner en `aprende:tablas`: bien y rápido sube de
  caja, error vuelve a la 0 y la pregunta reaparece en la partida), práctica
  por tabla con trucos y un mapa de colores de lo dominado. Progreso
  `tablas` (`tabla-2` … `tabla-10` y `repaso`), máximo 30 ⭐.
- **Pasar el progreso a otro aparato** (`progreso.html` + `js/progreso.js`,
  enlazado desde el inicio): todo lo guardado (`aprende:*` menos el
  silencio) se vuelve un código `ANA1-` + base64 o un archivo. Al cargar se
  **combina**, nunca se pisa: mejores estrellas, la racha más reciente, la
  caja más alta de cada multiplicación.
- Herramientas de desarrollo en `herramientas/` (Node): generadores
  (problemas de ajedrez, mapa, la lista de `sw.js`, los íconos de la app) y
  pruebas (ajedrez, chistes, misión, ortografía, ciencias, resumen,
  `generar-sw.js --verificar`). Antes de publicar: todas con «TODO BIEN». Se suben con el resto
  del repo (el deploy publica la raíz), pero ninguna página las usa.
- **Mis tareas** (`juegos/tareas.html` + `js/tareas.js`, datos en
  `js/tareas-datos.js`; nov-2026): las tareas del colegio como un camino
  con Capi, en su propia fila «Tus tareas» arriba de los juegos. Regla de
  oro: **no se le da la tarea hecha**. En cada paso elige entre varias ideas
  (o escribe la suya) y al final ve su plan ordenado para copiarlo y
  escribirlo ella en el cuaderno, con una lista para revisar; marcar la
  lista entera da 3 ⭐ (progreso `tareas` → id de la tarea; al agregar una,
  subir `data-max` de la tarjeta). Lo que elige queda en
  `aprende:tarea:<id>` (solo en ese aparato) y lo que escribe se muestra
  escapado. Tarea nueva = una entrada en `TAREAS` (su `tipo` dice qué
  pantalla la arma; hoy solo existe `cuento-animal`). Sin datos del colegio
  (nombre, grado, maestra, fechas) ni el nombre del libro: es público.
  - «Write a Tale» (`fabula-animal`, inglés): planear y escribir un cuento
    de animales (Parte 1: animal, 3 cosas especiales, dibujo, personajes y
    si se llevan bien, dónde y cuándo, lección o explicación de la
    naturaleza; Parte 2: título y los párrafos Beginning, Middle y Ending).
    Las ideas están en inglés con 🔊 (voz en-US) y las instrucciones en
    español. Su borrador (Daisy la delfín, con Sammy y Coco) va primero y
    marcado «Tu idea» (`deBorrador`); hay 4 animales más (búho, capibara,
    camaleón, luciérnaga) y «Invento el mío» (listas genéricas con {N},
    {A}, {S}…). Cada animal trae su pregunta de la naturaleza («Why do
    dolphins jump…?») para el camino de la explicación.
- "Chistes y adivinanzas" (`juegos/chistes.html` + `js/chistes.js`, datos en
  `js/chistes-datos.js`; dic-2026). Dos pestañas (`#adivinanzas` abre la
  segunda). **Chistes**: 46 cortos (pregunta y remate) en 5 categorías
  (animales, del cole, «¿Qué le dijo…?», Capi/ajedrez/fútbol/robots y en
  inglés con un «truco» que explica el juego de palabras); se revela
  tocando, Capi se ríe (`CapiRival.dibujo`, por eso carga
  `js/capi-rival.js`), no se repiten hasta ver todos, voz opcional (es o
  en). Favoritos (`aprende:chistes-favoritos`) y chistes propios
  (`aprende:chistes-mios`) son **objetos**, no listas, para que el traspaso
  de `progreso.html` los combine. No dan estrellas. **Adivinanzas**: 36
  en 3 niveles con candado (medio pide ⭐ en fácil; difícil, en medio), 10
  al azar de 12 por partida (así 3 ⭐ permiten un error), 4 opciones; suma la que adivina al primer intento y sin
  pista. Al acertar se marca en amarillo dónde estaba escondida la
  respuesta (`escondida`: «plata no es», «Agua… cate»). Progreso `chistes`
  → nivel, máximo 9 ⭐. Reglas del contenido: cortos, de la tradición oral
  o nuevos, sin burlarse de cómo habla o cómo es nadie, nada de novios, y
  las 3 trampas de cada adivinanza NO pueden servir también como respuesta.
  `node herramientas/probar-chistes.js` lo revisa (ids, trampas,
  escondidas, que alcancen para una partida).
- **Misión del día** (`juegos/mision.html`, dic-2026): el hábito de todos
  los días, arriba de todo en la portada. 5 retos cortos con datos de otros
  juegos (una tabla de multiplicar —de las que le cuestan en Tablas si hay
  datos en `aprende:tablas`; si no, del 3 al 9—, una palabra en inglés con su
  dibujo, una adivinanza, una palabra en portugués y una cuenta: suma con
  llevada, resta pidiendo prestado o el número que falta, con los errores de
  siempre como trampas) y al final el chiste del día y un enlace al problema
  de ajedrez si no lo hizo. Si se equivoca prueba otra; suma la del primer
  intento. Terminarla **siempre** da al menos 1 ⭐ y cuenta para la racha
  (3 ⭐ permiten un error): lo que importa es hacerla todos los días.
  - `js/mision-motor.js` (puro): todo sale de la **fecha** (el mismo día, la
    misma misión aunque recargue). Cada lista se recorre en un orden mezclado
    por vuelta (`delCiclo`), sin repetir hasta usarlas todas ni dos días
    seguidos. Las trampas del portugués se comparan por sentido («hola» y
    «hola (entre amigos)» no van juntas). Carga sus datos recién al armar la
    misión, así la portada lo usa solo para la racha.
  - `js/mision.js` (pantalla). Guarda `aprende:mision` = { "AAAA-MM-DD":
    estrellas } (la mejor de cada día); la **racha se calcula** (sigue viva
    si la hizo hoy o ayer) y `progreso.js` junta los días al pasar el
    progreso. No suma a `aprende:progreso` ni toca `aprende:tablas`. La
    tarjeta de la portada no tiene `data-juego` (`inicio.js` le pinta
    «✅ ¡Cumplida!» o la racha).
  - `node herramientas/probar-mision.js`: 400 días seguidos (con y sin datos
    de Tablas): 4 opciones distintas con la correcta de verdad, la misma
    misión al repetir el día, nada dos días seguidos, y la racha en cambios
    de mes, de año y bisiesto. Correrlo al tocar los datos de inglés,
    portugués, chistes o adivinanzas.
- "Ortografía" (`juegos/ortografia.html` + `js/ortografia.js`, datos en
  `js/ortografia-datos.js`; dic-2026). 3 niveles con candado: b, v, h, m
  antes de b/p y mayúsculas → g, j, ll, y, c, s, z → tildes. 10 por partida
  (como mucho 3 de la misma regla); después de contestar, el truco de la
  regla (`REGLAS_ORTO`), y al final «Para repasar» con lo que le costó.
  Progreso `ortografia` → nivel, máximo 9 ⭐. Ejercicios `hueco` (la
  palabra con «_» y letras) y `elige` (2 o 3 formas). **Regla de oro: solo
  una forma puede existir**: nada de homófonos (vaca/baca, ola/hola,
  taza/tasa, rayo/rallo) ni de palabras que sin tilde son otra (inglés,
  número, bebé, río, frío, máquina, último, dólar, papá). Cada uno tiene una
  pista (dibujo y qué es). Mayúsculas con los personajes de Capi y lugares
  genéricos; días, meses e idiomas en minúscula. `node
  herramientas/probar-ortografia.js` lo revisa contra la lista `EXISTEN`
  (agregar ahí las que aparezcan), saca la tilde de la regla (`acento`:
  aguda, llana, esdrujula, hiato) y comprueba que esté en la sílaba que
  corresponde. Se probó que atrapa errores puestos a propósito.
- "Ciencias naturales" (`juegos/ciencias.html` + `js/ciencias.js`, datos en
  `js/ciencias-datos.js`; dic-2026). 5 temas sin candado (cuerpo, animales,
  plantas, agua y materia, Tierra y espacio), 8 retos por partida de 13–14
  por tema: pregunta, verdadero o falso, clasificar (una cosa por vez a su
  grupo) y ordenar (tocar los pasos en orden). Suma el reto sin ningún
  error; 3 ⭐ permiten un error. Después de cada uno, un «¿Sabías que…?».
  Progreso `ciencias` → tema, máximo 15 ⭐. Solo datos con UNA respuesta de
  libro (se dejaron afuera el maíz —botánicamente fruto— y la papa —es
  tallo—); no dice que siga el programa del colegio.
  `node herramientas/probar-ciencias.js` revisa la forma (los datos se
  revisaron a mano) y que cada tema tenga algún «falso».
- **Resumen para papá** (`resumen.html` + `js/resumen.js`, motor puro
  `js/resumen-motor.js`; dic-2026; enlace al final de la portada). Lee SOLO
  lo de ese aparato (sin servidor): los últimos 7 días del registro de
  actividad (días que jugó, partidas, barras por día, a qué jugó, en qué se
  equivocó), la Misión y el problema de ajedrez, las tablas que no domina
  (`aprende:tablas`, de siempre), lo completo y lo que nunca probó.
  «Dónde le cuesta» mira lo que JUGÓ: un nivel con 2+ partidas y la mitad o
  más de 1 ⭐, o un juego con 3+ así (no marca un nivel probado una vez).
  Los nombres, íconos y `data-max` salen de las tarjetas de `index.html`
  (no hay otra lista). El primer día, sin registro, muestra lo de siempre y
  avisa desde cuándo se anota. `node herramientas/probar-resumen.js`:
  vacío, semana que cruza de mes, «le cuesta», dos aparatos juntados con
  `progreso.html` y que cada tarjeta tenga su `finDePartida`.
- Los 18 juegos y la Misión del día están completos. Si se agregan juegos nuevos, seguir el mismo
  patrón (página en `juegos/` + script en `js/` + tarjeta en index.html).
