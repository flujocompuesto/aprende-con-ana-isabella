# Aprende con Ana Isabella

Sitio de juegos educativos hecho a mano por su papá para una niña de 8 a 10
años: programación, robótica, banderas, matemáticas, lectura, memoria,
fracciones, inglés, portugués, ajedrez, videos para YouTube, geografía,
finanzas para niños, cuentos, tablas de multiplicar y chistes y adivinanzas.
Cada juego tiene niveles, sonidos, celebraciones y estrellas que se guardan
en el navegador. Los niveles más difíciles se abren al ganar estrellas en los
anteriores.

## Cómo verlo

En línea: https://aprende-con-ana-isabella.pages.dev (se publica solo con
cada cambio en `main`). En local basta con abrir `index.html`.

Se puede **instalar como app** en la tablet o el celular (en Chrome, «Pon a
Capi en la pantalla de inicio» al final de la portada; en el iPad, Safari →
Compartir → Agregar a inicio) y funciona **sin internet**, menos las
banderas y el ajedrez en línea (la voz 🔊 depende de cada aparato).

## Estructura

- `index.html` — página de inicio: las tareas, «Sigue donde te quedaste» y
  los juegos agrupados por materia, con las estrellas ganadas.
- `lecciones/` y `juegos/` — una página por juego.
- `css/style.css` — estilos compartidos (estilo libro ilustrado).
- `img/` — Capi, la capibara mascota, y los íconos dibujados de cada juego.
- `js/comun.js` — sonidos, confeti, animaciones y estrellas guardadas
  (lo usan todos los juegos).
- `js/inicio.js` — arma «Sigue donde te quedaste» y muestra el progreso en
  la página de inicio.
- `js/` — la lógica de cada juego (un archivo por juego).
- `manifest.webmanifest`, `sw.js` y `img/app/` — la app instalable y sin
  internet. Después de agregar o borrar archivos, correr
  `node herramientas/generar-sw.js` (actualiza la lista de `sw.js`).

## Misión del día

Arriba de todo en la portada: 5 retos cortitos de distintos juegos (una
tabla, una palabra en inglés, una adivinanza, una palabra en portugués y una
cuenta) y el chiste del día al final, con una racha 🔥 de días seguidos.
Todos los días otra; se arma con la fecha (`js/mision-motor.js`) y se prueba
con `node herramientas/probar-mision.js`.

## Mis tareas

Las tareas del colegio, paso a paso con Capi: en cada paso se elige una
idea (o se escribe la propia) y al final queda un plan para escribir la
tarea en el cuaderno. La primera es «Write a Tale», un cuento de animales
en inglés. Las tareas se agregan en `js/tareas-datos.js`.

## Para papá

`resumen.html` (enlace al final de la portada): qué jugó esta semana, dónde
le cuesta, en qué se equivocó, las tablas que todavía no domina, lo que va
bien y lo que nunca probó. Lee solo lo guardado en ese aparato; para verlo
todo junto, pasar el progreso con «Lleva tus estrellas».

## Juegos disponibles

- **Ortografía** — ¿b o v?, ¿con h?, ¿ll o y?, ¿c, s o z?, mayúsculas y
  tildes, en 3 niveles, con el truco de cada regla.
- **Ciencias naturales** — el cuerpo, los animales, las plantas, el agua y
  el espacio: preguntas, verdadero o falso, clasificar y ordenar, con un
  dato curioso después de cada reto.

- **Chistes y adivinanzas** — chistes cortos por categoría (también en
  inglés) para revelar tocando, con favoritos y chistes inventados por ella;
  y adivinanzas en 3 niveles que marcan dónde estaba escondida la respuesta.

- **Robot Programador** — arma un programa de flechas para que el robot
  llegue a la estrella esquivando rocas. 8 niveles que se desbloquean en
  orden (los últimos son laberintos); 3 estrellas si usas el camino más corto.
- **Banderas del mundo** — adivina el país por su bandera, con niveles
  fácil, intermedio, difícil y experto (banderas que se parecen). Las banderas se cargan desde flagcdn.com.
- **Números mágicos** — resuelve operaciones con un teclado interactivo,
  con objetos para contar en el nivel fácil, rachas y estrellas. Niveles
  fácil (sumas/restas), intermedio (+/-/×), difícil (+/-/×/÷) y experto
  (números de 3 cifras y "el número que falta").
- **Memoria de perritos** — encuentra las parejas de perritos iguales, con
  ilustraciones SVG originales. Niveles fácil (3 pares), intermedio (6 pares),
  difícil (10 pares) y experto (12 pares con perritos gemelos).
- **Aventura de lectura** — ordena las letras revueltas para formar la palabra,
  con una pista de emoji. Niveles fácil (palabras cortas), intermedio
  (medianas), difícil (largas) y experto (muy largas, con Ñ).
- **Fracciones divertidas** — aprende fracciones de forma visual: identifica la
  fracción coloreada, colorea una fracción tocando las partes, y compara cuál
  es mayor, con pizzas y barras. Niveles fácil, intermedio, difícil y experto
  (fracciones equivalentes y sumas).

- **Inglés divertido** — vocabulario en inglés por temas (animales, colores,
  números, comida, cuerpo, mi mundo, acciones, ropa, deportes, escuela,
  familia, emociones, espacio y de miedito): mirar, escuchar la
  pronunciación, traducir y deletrear, contra reloj. Al final se repasan las
  palabras. Con estrellas en 4 temas se abre el Desafío final.

- **Aprende ajedrez** — 26 capítulos con Capi: lo básico (piezas, jaque y
  mate, cómo empezar, una partida), el centro (con un termómetro que mide
  quién lo controla y una batalla contra Capi), reglas especiales (comer al
  paso, coronar, el enroque, ahogado y tablas), táctica (pieza sola, tenedor, clavada,
  descubierta), mates de campeona, finales (mate con dama, con torre, regla
  del cuadrado) y retos (coordenadas, Capi Hacker). Contra Capi se elige
  nivel: Noob, Semi-Pro, Pro o Hacker. Cada día hay un
  **problema del día** con racha 🔥, y después de cada partida se puede ver
  **«¿Dónde me equivoqué?»**. Con **Jugar con papá** se juega de a dos en
  el mismo aparato o en línea, cada uno en el suyo, con un código de 4
  números.
- **Explora el mundo** — continentes, países y capitales tocando un mapa de
  verdad; en experto, toda América Latina.
- **Mi alcancía** — necesidades y deseos, los tres frascos, una meta de
  ahorro con tentaciones y el interés compuesto con un gráfico.
- **Cuentos de Capi** — 22 cuentos originales para leer o escuchar, con
  preguntas de comprensión: de fútbol, de miedito y «Las semillas de
  Sofía», sobre el dinero.
- **Tablas de multiplicar** — un repaso que pregunta más las que cuestan,
  con trucos y un mapa de lo que ya domina.
- **Mi progreso** (`progreso.html`) — pasar las estrellas a otro aparato con
  un código o un archivo.

- **Robótica** — con Capi, la ingeniera: programa un robot con bloques
  (avanzar, girar, repetir y sensores, con programas que deben funcionar en
  varios tableros) y arma circuitos girando cables (interruptor, motor, serie,
  paralelo y cortocircuito). 10 niveles en cada taller.

- **Curso de portugués** — 16 unidades con Capi: palabras con su
  pronunciación, práctica, armar frases y conversaciones en portugués
  (presentarse y pedir comida en una cafetería).

- **Estudio de videos** — 7 unidades con Capi para aprender a hacer videos
  de YouTube: la idea, cuidarse en internet, el guion, grabar (un estudio con
  luz, ruido y celular), editar (cortar y ordenar tomas), la miniatura y
  subirlo con papá. En el camino se arma un plan de video para imprimir.

## Herramientas (Node)

- `node herramientas/probar-ajedrez.js` — verifica el ajedrez con el motor.
- `node herramientas/generar-problemas-ajedrez.js` — genera el banco del
  problema del día.
- `node herramientas/generar-mapa.js <geojson>` — genera el mapa del mundo
  (datos de Natural Earth, dominio público).

## Cómo agregar un juego nuevo

1. Crea `juegos/mi-juego.html` copiando la estructura de otro juego (carga
   `js/comun.js` antes del script del juego).
2. Crea su lógica en `js/mi-juego.js` y, al terminar la partida, llama
   `Aprende.finDePartida("mi-juego", nivel, estrellas)`.
3. Agrega su tarjeta en `index.html`, dentro de la materia que le toca
   (`<section class="materia">`), con `data-juego="mi-juego"` y `data-max`
   (estrellas máximas) para que se vea el progreso.
4. Corre `node herramientas/generar-sw.js` para que también funcione sin
   internet (y revisa que la página nueva tenga las etiquetas de la app en
   el `<head>`, copiadas de otra).
