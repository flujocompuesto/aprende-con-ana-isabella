// Chistes y adivinanzas — Aprende con Ana Isabella
// Chistes cortos (una pregunta y su remate) y adivinanzas en 3 niveles. Son
// de la tradición oral (de todos) y algunos nuevos con Capi, el ajedrez, el
// fútbol y los robots. Reglas al agregar: cortos, sin burlarse de cómo habla
// o cómo es nadie, nada de novios, y en español neutro (si el chiste depende
// de un dicho que ella no usa, no va). Se revisan con
// `node herramientas/probar-chistes.js`.

// ---- Chistes ----
// p: la pregunta (o el comienzo), r: el remate. En inglés, "truco" explica
// en español por qué da risa.

const CATEGORIAS_CHISTES = [
  { id: "animales", nombre: "De animales" },
  { id: "cole", nombre: "Del cole" },
  { id: "quele", nombre: "¿Qué le dijo…?" },
  { id: "capi", nombre: "Capi, ajedrez, fútbol y robots" },
  { id: "ingles", nombre: "En inglés" },
];

const CHISTES = [
  // De animales
  { id: "pez", cat: "animales", p: "¿Qué le dice un pez a otro pez?", r: "¡Nada!" },
  { id: "abeja", cat: "animales", p: "¿Qué hace una abeja en el gimnasio?", r: "¡Zum-ba!" },
  { id: "cebra", cat: "animales", p: "¿Cuál es el animal más antiguo?", r: "La cebra, porque está en blanco y negro." },
  { id: "taladro", cat: "animales", p: "¿Qué hace un perro con un taladro?", r: "¡Ta-ladrando!" },
  { id: "vaca", cat: "animales", p: "¿Qué hace una vaca cuando sale el sol?", r: "¡Sombra!" },
  { id: "focas", cat: "animales", p: "¿Por qué las focas siempre miran hacia arriba?", r: "¡Porque ahí están los focos!" },
  { id: "pato", cat: "animales", p: "¿Qué le dijo el pato a la pata?", r: "¡Estamos em-patados!" },
  { id: "cola", cat: "animales", p: "¿Cuál es el animal que come con la cola?", r: "Todos. Ninguno se la quita para comer." },
  { id: "iguana", cat: "animales", p: "¿Qué le dice una iguana a su hermana gemela?", r: "¡Somos iguanitas!" },
  { id: "elefante", cat: "animales", p: "¿Por qué el elefante no usa computadora?", r: "Porque le tiene miedo al ratón." },
  { id: "pajaros", cat: "animales", p: "¿Por qué los pájaros vuelan hacia el sur?", r: "Porque caminando tardarían muchísimo." },
  { id: "perro-cola", cat: "animales", p: "—Mamá, ¿por qué el perro mueve la cola?", r: "—Porque la cola no puede mover al perro." },

  // Del cole
  { id: "libro-mate", cat: "cole", p: "¿Por qué el libro de matemáticas está triste?", r: "Porque tiene muchos problemas." },
  { id: "caminar", cat: "cole", p: "—Pepito, conjuga el verbo caminar. —Yo camino, tú caminas, él camina… —¡Más rápido, Pepito!", r: "—Yo corro, tú corres, él corre…" },
  { id: "manzanas", cat: "cole", p: "—Pepito, si tengo diez manzanas en una mano y diez en la otra, ¿qué tengo?", r: "—¡Unas manos gigantes, maestra!" },
  { id: "despacio", cat: "cole", p: "—Pepito, ¿por qué llegas tarde?", r: "—Es que vi un letrero que decía: «Escuela, vaya despacio»." },
  { id: "luna-china", cat: "cole", p: "—Pepito, ¿qué queda más lejos: China o la Luna?", r: "—¡China, maestra! La Luna la vemos todas las noches." },
  { id: "no-hice", cat: "cole", p: "—Maestra, ¿usted me castigaría por algo que no hice? —¡Claro que no!", r: "—Qué bueno, porque no hice la tarea." },
  { id: "distraido", cat: "cole", p: "—Mamá, mamá, en el cole me dicen distraído.", r: "—Niño, tú vives en la casa de enfrente." },

  // ¿Qué le dijo…?
  { id: "cero-ocho", cat: "quele", p: "¿Qué le dijo el 0 al 8?", r: "¡Qué bonito cinturón!" },
  { id: "semaforo", cat: "quele", p: "¿Qué le dijo un semáforo a otro?", r: "No me mires, que me estoy cambiando." },
  { id: "uvas", cat: "quele", p: "¿Qué le dijo una uva verde a una uva morada?", r: "¡Respira, respira!" },
  { id: "pared", cat: "quele", p: "¿Qué le dijo una pared a otra pared?", r: "Nos vemos en la esquina." },
  { id: "sol-luna", cat: "quele", p: "¿Qué le dijo el sol a la luna?", r: "¡Tan grande y todavía no te dejan salir de día!" },
  { id: "mar", cat: "quele", p: "¿Qué le dijo el mar a la playa?", r: "Nada, solo le hizo una ola." },
  { id: "impresora", cat: "quele", p: "¿Qué le dijo una impresora a otra?", r: "¿Esa hoja es tuya o es impresión mía?" },
  { id: "gelatina", cat: "quele", p: "¿Qué le dijo la cuchara a la gelatina?", r: "¡No tiembles, que no te voy a hacer nada!" },
  { id: "taza", cat: "quele", p: "¿Qué le dijo una taza a otra taza?", r: "¿Qué taza pasando?" },
  { id: "aladino", cat: "quele", p: "¿Cuál es el colmo de Aladino?", r: "Tener mal genio." },
  { id: "cachorro", cat: "quele", p: "—Doctor, doctor, creo que soy un perro. —¿Y desde cuándo le pasa?", r: "—¡Desde cachorro!" },

  // Capi, ajedrez, fútbol y robots
  { id: "capitana", cat: "capi", p: "¿Por qué Capi siempre es la capitana del equipo?", r: "¡Porque es CAPI-tana!" },
  { id: "mandarina", cat: "capi", p: "¿Por qué Capi lleva una mandarina en la cabeza?", r: "Para tener siempre las ideas frescas." },
  { id: "escondidas", cat: "capi", p: "¿Por qué Capi nunca gana a las escondidas?", r: "Porque la mandarina siempre la delata." },
  { id: "peon", cat: "capi", p: "¿Por qué el peón está tan contento?", r: "Porque sueña con ser dama cuando sea grande." },
  { id: "letra-l", cat: "capi", p: "¿Cuál es la letra favorita del caballo de ajedrez?", r: "¡La L!" },
  { id: "enroque", cat: "capi", p: "¿Qué le dijo el rey a la torre?", r: "¡Ven acá, que nos vamos a enrocar!" },
  { id: "cancha", cat: "capi", p: "¿Por qué la cancha de fútbol está triste?", r: "Porque todo el mundo la pisa." },
  { id: "virus", cat: "capi", p: "¿Por qué el robot fue al doctor?", r: "Porque tenía un virus." },
  { id: "galletas", cat: "capi", p: "¿Cuál es la comida favorita de los robots?", r: "Las galletas con chips." },
  { id: "acero", cat: "capi", p: "¿Por qué los robots nunca tienen miedo?", r: "Porque tienen nervios de acero." },

  // En inglés
  { id: "gummy", cat: "ingles", p: "What do you call a bear with no teeth?", r: "A gummy bear!", truco: "«Gummy bear» es un osito de goma… ¡y «gummy» también es sin dientes!" },
  { id: "fsh", cat: "ingles", p: "What do you call a fish with no eyes?", r: "A fsh!", truco: "Le quitaron la «i» a «fish», y la «i» suena como «eye» (ojo)." },
  { id: "lettuce", cat: "ingles", p: "Knock, knock! —Who's there? —Lettuce. —Lettuce who?", r: "Lettuce in, it's cold out here!", truco: "«Lettuce» (lechuga) suena como «let us»: «déjanos entrar»." },
  { id: "cake", cat: "ingles", p: "Why did the student eat her homework?", r: "Because the teacher said it was a piece of cake!", truco: "«A piece of cake» es un pedazo de pastel… y también quiere decir «¡facilísimo!»." },
  { id: "jaguar", cat: "ingles", p: "What does a jaguar say to another jaguar?", r: "Jaguar you?", truco: "«Jaguar you?» suena como «How are you?» (¿cómo estás?)." },
  { id: "bicycle", cat: "ingles", p: "Why can't a bicycle stand up by itself?", r: "Because it's two tired!", truco: "«Two tired» (dos llantas) suena igual que «too tired» (muy cansada)." },
];

// ---- Adivinanzas ----
// texto: los versos (una línea cada uno). respuesta + emoji, 3 trampas que
// NO sirven como respuesta, una pista, y "escondida": las partes del texto
// donde se esconde la respuesta (se marcan al adivinar).

const NIVELES_ADIVINANZAS = {
  facil: { nombre: "Fácil", detalle: "Frutas, animales y cosas de la casa" },
  medio: { nombre: "Medio", detalle: "Hay que pensar un poquito más" },
  dificil: { nombre: "Difícil", detalle: "Trampas, palabras escondidas ¡y un número!" },
};

const ADIVINANZAS = [
  // Fácil
  { id: "platano", nivel: "facil", texto: ["Oro parece,", "plata no es.", "¿Qué es?"], respuesta: "el plátano", emoji: "🍌", trampas: ["la fresa", "la uva", "la sandía"], pista: "Es una fruta amarilla y larga.", escondida: ["plata no es"] },
  { id: "pera", nivel: "facil", texto: ["Blanca por dentro,", "verde por fuera;", "si quieres que te lo diga,", "espera."], respuesta: "la pera", emoji: "🍐", trampas: ["la fresa", "la naranja", "la cereza"], pista: "Es una fruta. Lee bien la última palabra…", escondida: ["pera"] },
  { id: "pina", nivel: "facil", texto: ["Tiene corona", "y no es rey;", "tiene escamas", "y no es pez."], respuesta: "la piña", emoji: "🍍", trampas: ["el plátano", "el pescado", "la sandía"], pista: "Es una fruta con hojas de punta arriba." },
  { id: "reloj", nivel: "facil", texto: ["Tengo agujas", "y no sé coser;", "tengo números", "y no sé leer."], respuesta: "el reloj", emoji: "⏰", trampas: ["el cactus", "el libro", "la calculadora"], pista: "Te dice la hora." },
  { id: "cama", nivel: "facil", texto: ["Tiene cuatro patas", "y no puede caminar;", "tiene cabecera", "y no sabe pensar."], respuesta: "la cama", emoji: "🛏️", trampas: ["la silla", "el perro", "la lámpara"], pista: "Ahí duermes todas las noches." },
  { id: "paraguas", nivel: "facil", texto: ["Cuando llueve, me abren;", "cuando para, me cierran."], respuesta: "el paraguas", emoji: "☂️", trampas: ["la ventana", "la flor", "la puerta"], pista: "Lo llevas en la mano para no mojarte." },
  { id: "mandarina", nivel: "facil", texto: ["Soy redondita y anaranjada,", "y viajo en la cabeza", "de una capibara."], respuesta: "la mandarina", emoji: "🍊", trampas: ["la pelota", "el sol", "la luna"], pista: "¡Mira a Capi!" },
  { id: "caracol", nivel: "facil", texto: ["Lleva su casa a cuestas,", "no tiene patas para caminar", "y saca sus cuernitos", "para mirar."], respuesta: "el caracol", emoji: "🐌", trampas: ["la tortuga", "el cangrejo", "la hormiga"], pista: "Es muy lento y deja un caminito brillante." },
  { id: "pinguino", nivel: "facil", texto: ["Soy un ave y no vuelo,", "me visto de blanco y negro", "y vivo donde hace frío."], respuesta: "el pingüino", emoji: "🐧", trampas: ["la cebra", "el oso polar", "la gallina"], pista: "Camina como bamboleándose." },
  { id: "libro", nivel: "facil", texto: ["Tengo hojas", "y no soy árbol;", "tengo lomo", "y no soy caballo."], respuesta: "el libro", emoji: "📖", trampas: ["la lechuga", "la mochila", "la silla"], pista: "Tiene cuentos adentro." },
  { id: "escoba", nivel: "facil", texto: ["Salgo de la sala,", "voy a la cocina,", "meneando la cola", "como una gallina."], respuesta: "la escoba", emoji: "🧹", trampas: ["la mesa", "la cuchara", "el zapato"], pista: "Sirve para barrer." },
  { id: "queso", nivel: "facil", texto: ["Redondo como la luna,", "blanco como la cal;", "me hacen de leche pura", "y ya no te digo más."], respuesta: "el queso", emoji: "🧀", trampas: ["la leche", "la pelota", "el pan"], pista: "A los ratones les encanta." },

  // Medio
  { id: "aguacate", nivel: "medio", texto: ["Agua pasa por mi casa,", "cate de mi corazón."], respuesta: "el aguacate", emoji: "🥑", trampas: ["la sandía", "el coco", "el pepino"], pista: "Junta la primera palabra con la que empieza el segundo verso.", escondida: ["Agua", "cate"] },
  { id: "coco", nivel: "medio", texto: ["Tiene ojos y no ve,", "tiene agua y no la bebe,", "tiene carne y no la come."], respuesta: "el coco", emoji: "🥥", trampas: ["la papa", "la sandía", "la manzana"], pista: "Cae de una palmera." },
  { id: "ajo", nivel: "medio", texto: ["Tiene dientes", "y no come;", "tiene cabeza", "y no piensa."], respuesta: "el ajo", emoji: "🧄", trampas: ["el peine", "la cebolla", "la zanahoria"], pista: "Se usa para cocinar y huele fuerte." },
  { id: "cebolla", nivel: "medio", texto: ["En el campo me crié,", "atada con verdes lazos,", "y aquel que llora por mí", "me está partiendo en pedazos."], respuesta: "la cebolla", emoji: "🧅", trampas: ["el ajo", "la lechuga", "la zanahoria"], pista: "Cuando la cortas, te hace llorar." },
  { id: "lengua", nivel: "medio", texto: ["Entre dos paredes blancas", "hay una flor colorada,", "que con lluvia o con sol", "siempre está mojada."], respuesta: "la lengua", emoji: "👅", trampas: ["la rosa", "la fresa", "el pez"], pista: "Las paredes blancas son los dientes." },
  { id: "campana", nivel: "medio", texto: ["Una viejita con un solo diente", "que llama a toda la gente."], respuesta: "la campana", emoji: "🔔", trampas: ["el reloj", "la escoba", "el tambor"], pista: "Suena: ¡talán, talán!" },
  { id: "candado", nivel: "medio", texto: ["Chiquito como un ratón,", "cuida la casa", "como un león."], respuesta: "el candado", emoji: "🔒", trampas: ["el ratón", "la hormiga", "el timbre"], pista: "Se abre con una llave." },
  { id: "camisa", nivel: "medio", texto: ["Tiene cuello", "y no tiene cabeza;", "tiene brazos", "y no tiene manos."], respuesta: "la camisa", emoji: "👕", trampas: ["la botella", "el sillón", "la jirafa"], pista: "Te la pones." },
  { id: "toalla", nivel: "medio", texto: ["¿Qué se moja", "mientras te seca?"], respuesta: "la toalla", emoji: "🛁", trampas: ["el sol", "el paraguas", "la lluvia"], pista: "La usas al salir de la ducha." },
  { id: "escalera", nivel: "medio", texto: ["Sube y baja,", "sube y baja,", "pero nunca se mueve."], respuesta: "la escalera", emoji: "🪜", trampas: ["el ascensor", "el columpio", "la pelota"], pista: "Tiene escalones." },
  { id: "piano", nivel: "medio", texto: ["Cien amigos tengo,", "todos en una tabla;", "si yo no los toco,", "ellos no me hablan."], respuesta: "el piano", emoji: "🎹", trampas: ["la guitarra", "el tambor", "la flauta"], pista: "Sus amigos son teclas blancas y negras." },
  { id: "caballo", nivel: "medio", texto: ["Salto en forma de L", "y paso por encima", "de las otras piezas."], respuesta: "el caballo de ajedrez", emoji: "♞", trampas: ["el alfil", "la torre", "el rey"], pista: "¡Tú lo mueves todo el tiempo en el ajedrez!" },

  // Difícil
  { id: "tela", nivel: "dificil", texto: ["Te la digo", "y te la repito,", "y no la adivinas", "ni en un ratito."], respuesta: "la tela", emoji: "👗", trampas: ["la canción", "el cuento", "la carta"], pista: "Lee despacio las dos primeras palabras.", escondida: ["Te la"] },
  { id: "hilo", nivel: "dificil", texto: ["Y lo es, y lo es,", "y no lo adivinas", "ni en un mes."], respuesta: "el hilo", emoji: "🧵", trampas: ["el ovillo", "el botón", "la aguja"], pista: "Dilo rápido: «y-lo»…", escondida: ["Y lo es"] },
  { id: "hoyo", nivel: "dificil", texto: ["Mientras más le quitas,", "más grande se hace."], respuesta: "el hoyo", emoji: "🕳️", trampas: ["el pastel", "la montaña", "la pelota"], pista: "Lo haces cavando en la arena." },
  { id: "silencio", nivel: "dificil", texto: ["Si dices mi nombre,", "desaparezco."], respuesta: "el silencio", emoji: "🤫", trampas: ["la sombra", "el fantasma", "el eco"], pista: "Shhh…" },
  { id: "oscuridad", nivel: "dificil", texto: ["Cuanto más grande es,", "menos se ve."], respuesta: "la oscuridad", emoji: "🌑", trampas: ["el elefante", "la montaña", "la luz"], pista: "Llega cuando apagas la luz." },
  { id: "calle", nivel: "dificil", texto: ["Todos pasan por mí,", "yo nunca paso por nadie;", "todos preguntan por mí,", "yo no pregunto por nadie."], respuesta: "la calle", emoji: "🛣️", trampas: ["el cartero", "la escuela", "el reloj"], pista: "Los carros andan por ella." },
  { id: "huevo", nivel: "dificil", texto: ["Vengo de padres que cantan", "aunque yo nunca canté;", "soy blanco por fuera", "y amarillo por dentro."], respuesta: "el huevo", emoji: "🥚", trampas: ["el pollito", "el limón", "la piña"], pista: "Los padres que cantan son el gallo y la gallina." },
  { id: "gata", nivel: "dificil", texto: ["Tiene ojos de gato,", "orejas de gato,", "patas de gato,", "y no es gato."], respuesta: "la gata", emoji: "🐈", trampas: ["el perro", "el ratón", "el conejo"], pista: "¡Es una trampa! Piensa en la familia del gato." },
  { id: "ballena", nivel: "dificil", texto: ["Es la reina de los mares,", "su boca es muy grande y buena,", "y como nunca va vacía,", "dicen que siempre va llena."], respuesta: "la ballena", emoji: "🐋", trampas: ["el tiburón", "el pulpo", "la sirena"], pista: "Busca la respuesta escondida en el último verso.", escondida: ["va llena"] },
  { id: "rey", nivel: "dificil", texto: ["Me muevo solo una casilla,", "pero si me dan jaque mate,", "se acaba la partida."], respuesta: "el rey", emoji: "♚", trampas: ["el peón", "la dama", "el caballo"], pista: "Lleva corona." },
  { id: "seis", nivel: "dificil", texto: ["Soy un número:", "si me pones de cabeza,", "valgo tres más."], respuesta: "el seis", emoji: "6️⃣", trampas: ["el ocho", "el nueve", "el cero"], pista: "Dale la vuelta a cada número en tu cabeza: ¿cuál se vuelve otro?" },
  { id: "labios", nivel: "dificil", texto: ["Dos hermanos sonrosados,", "juntos en silencio están,", "pero siempre necesitan", "separarse para hablar."], respuesta: "los labios", emoji: "👄", trampas: ["las orejas", "los ojos", "las manos"], pista: "Están en tu cara, alrededor de la boca." },
];

const POR_PARTIDA_ADIVINANZAS = 10;

if (typeof module !== "undefined") module.exports = { CATEGORIAS_CHISTES, CHISTES, NIVELES_ADIVINANZAS, ADIVINANZAS, POR_PARTIDA_ADIVINANZAS };
