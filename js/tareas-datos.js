// Tareas — Aprende con Ana Isabella
// Las tareas del colegio, convertidas en un camino paso a paso con Capi. Cada
// tarea es una entrada de TAREAS; su "tipo" dice qué pantalla la arma
// (js/tareas.js). La tarea nueva se agrega acá.
//
// La de hoy, «Write a Tale» (inglés): planear y escribir un cuento corto de
// animales. NO se le da el cuento hecho: en cada paso elige una opción (o
// escribe la suya) y al final le queda el plan para escribirlo ELLA en el
// cuaderno. Las opciones están en inglés porque eso es lo que entrega; las
// instrucciones, en español.
//
// En los textos: {N} nombre, {A} animal ("dolphin"), {a} con artículo
// ("a dolphin", "an owl"), {S}/{s} She/she o He/he, {su} her/his, {self}
// herself/himself, {Acap} el animal con mayúscula y {F} el primer amigo
// elegido (solo el nombre).

const TAREAS = [
  {
    id: "fabula-animal",
    tipo: "cuento-animal",
    materia: "Inglés",
    titulo: "Write a Tale",
    subtitulo: "Planea y escribe tu cuento de animales",
    libro: "Repasa las páginas 228–229 de tu libro de inglés.",
    // Lo que pide la tarea, dicho simple (pantalla de inicio).
    pide: [
      "<strong>Parte 1 — Planea tu cuento.</strong> Elige el animal principal, escribe 3 cosas que lo hacen especial y dibújalo. Nombra a los otros personajes y di si se llevan bien. Cuenta dónde y cuándo pasa. Decide si el cuento enseña una lección o explica algo de la naturaleza.",
      "<strong>Parte 2 — Escribe tu cuento.</strong> Ponle título y escribe un párrafo para cada parte: <em>Beginning</em> (comienzo), <em>Middle</em> (problema) y <em>Ending</em> (final).",
      "Las dos partes van en tu <strong>cuaderno de inglés</strong>.",
    ],
  },
];

// ---- Los animales para elegir ----
// "borrador": la idea que ya tenía (Daisy, con Sammy y Coco). Va primero.

const ANIMALES_CUENTO = [
  {
    id: "daisy",
    emoji: "🐬",
    nombre: "Daisy",
    animal: "dolphin",
    a: "a dolphin",
    ella: true,
    borrador: true,
    // Cuántas de las primeras opciones de cada lista vienen de su borrador.
    deBorrador: { especiales: 3, amigos: 2, donde: 1, cuando: 1, problemas: 1, titulos: 1, lecciones: 1 },
    especiales: [
      "She can jump very high out of the water.",
      "She is very friendly and intelligent.",
      "She can make beautiful sounds to talk with her friends.",
      "She can swim faster than a boat.",
      "She can sleep with one eye open.",
    ],
    amigos: ["Sammy, a little sea turtle", "Coco, a colorful fish", "Oli, a shy octopus", "Pearl, a grumpy crab"],
    donde: ["in the beautiful blue ocean, near a coral reef", "in a quiet bay with an old lighthouse", "deep in the sea, next to a sunken ship"],
    cuando: ["on a sunny summer morning", "on a stormy night", "long, long ago"],
    problemas: [
      "They find a baby fish trapped in a fishing net.",
      "A big storm pushes Sammy far away from home.",
      "Daisy and Coco argue about who is the fastest swimmer.",
      "The coral reef is full of plastic trash.",
    ],
    pregunta: "Why do dolphins jump out of the water?",
    porEso: "And that is why dolphins jump out of the water today.",
    titulos: ["Daisy the Brave Dolphin", "Daisy and the Fishing Net", "The Day Daisy Saved the Reef", "Why Dolphins Jump"],
    inicioBorrador: "One sunny morning, Daisy the dolphin was swimming happily in the ocean with her friends.",
    dibujo: [
      "Haz un óvalo largo y un poco curvo para el cuerpo (como una banana gordita).",
      "Adelante, una nariz larga y redondeada.",
      "Una aleta arriba, una a cada lado y la cola en forma de V al final.",
      "Ojos grandes y una sonrisa: ¡que se vea feliz!",
      "Alrededor: olas, burbujas, peces y coral.",
    ],
  },
  {
    id: "luna",
    emoji: "🦉",
    nombre: "Luna",
    animal: "owl",
    a: "an owl",
    ella: true,
    especiales: [
      "She can see in the dark.",
      "She can turn her head almost all the way around.",
      "She can fly without making any noise.",
      "She knows the name of every star.",
      "She is very wise and patient.",
    ],
    amigos: ["Pip, a tiny mouse", "Rocky, a noisy raccoon", "Bo, a sleepy bat", "Fern, a curious squirrel"],
    donde: ["in a tall tree in the forest", "in an old barn on a farm", "on a mountain covered with snow"],
    cuando: ["on a night with a full moon", "on a cold winter evening", "long, long ago"],
    problemas: [
      "Pip the mouse is lost in the dark forest.",
      "Rocky makes so much noise that nobody can sleep.",
      "The moon hides behind the clouds, and the animals are scared.",
      "Luna and Fern disagree about where to build a new nest.",
    ],
    pregunta: "Why do owls stay awake at night?",
    porEso: "And that is why owls stay awake all night.",
    titulos: ["Luna the Wise Owl", "Luna and the Lost Mouse", "The Night the Moon Disappeared", "Why Owls Stay Awake at Night"],
    dibujo: [
      "Un óvalo grande para el cuerpo y un círculo encima para la cabeza.",
      "Dos ojos muy grandes y redondos, con un círculo adentro.",
      "Un pico chiquito en forma de triángulo y dos plumitas de punta arriba.",
      "Las alas son como dos hojas a los lados del cuerpo.",
      "Siéntala en una rama, con la luna y estrellas atrás.",
    ],
  },
  {
    id: "kiko",
    emoji: "🦫",
    nombre: "Kiko",
    animal: "capybara",
    a: "a capybara",
    ella: false,
    especiales: [
      "He is the calmest animal in the jungle.",
      "He can swim and hold his breath underwater.",
      "All the other animals love to sit on his back.",
      "He loves to eat grass and juicy fruit.",
      "He never gets angry.",
    ],
    amigos: ["Lola, a little yellow bird", "Tico, a monkey who loves jokes", "Mango, a hungry caiman", "Nina, a nervous frog"],
    donde: ["by a river in the rainforest", "in a big swamp full of water lilies", "next to a warm pond in the jungle"],
    cuando: ["on a rainy afternoon", "during a very hot summer", "long, long ago"],
    problemas: [
      "The river is drying up, and the animals are thirsty.",
      "Tico plays a joke that makes Lola very sad.",
      "Mango the caiman wants to eat Nina the frog.",
      "All the animals want to sit on Kiko's back at the same time.",
    ],
    pregunta: "Why are capybaras so calm and friendly?",
    porEso: "And that is why every animal likes to sit next to a capybara today.",
    titulos: ["Kiko the Calm Capybara", "Kiko and the Dry River", "Everybody on Kiko's Back", "Why Capybaras Are So Calm"],
    dibujo: [
      "Un rectángulo con las esquinas redondas para el cuerpo (como un barril).",
      "La cabeza es otro rectángulo, con una nariz grande y cuadrada.",
      "Orejas chiquitas y redondas, y ojos pequeños.",
      "Patas cortitas, ¡casi no se ven!",
      "Ponle un río, plantas… y un pajarito sentado en su espalda. (¡O una mandarina en la cabeza, como Capi!)",
    ],
  },
  {
    id: "max",
    emoji: "🦎",
    nombre: "Max",
    animal: "chameleon",
    a: "a chameleon",
    ella: false,
    especiales: [
      "He can change the color of his skin.",
      "His eyes can look in two directions at the same time.",
      "His tongue is longer than his body.",
      "He can hold on to branches with his tail.",
      "He is very shy, but very smart.",
    ],
    amigos: ["Ruby, a bright red parrot", "Gus, a slow sloth", "Zara, a bossy snake", "Teo, a little beetle"],
    donde: ["in a green jungle full of flowers", "in a garden behind a big house", "on a tropical island"],
    cuando: ["at the start of spring", "on a windy morning", "long, long ago"],
    problemas: [
      "Max cannot find a color to hide from a hungry bird.",
      "Ruby and Zara argue about who is the most beautiful.",
      "Gus is too slow to get home before the storm.",
      "Max wants to be just one color, like everybody else.",
    ],
    pregunta: "Why do chameleons change color?",
    porEso: "And that is why chameleons change color today.",
    titulos: ["Max the Shy Chameleon", "Max and the Hungry Bird", "The Chameleon Who Wanted One Color", "Why Chameleons Change Color"],
    dibujo: [
      "Un óvalo para el cuerpo, con la espalda un poco jorobada.",
      "La cabeza con una puntita arriba, como un casco.",
      "Un ojo redondo y saltón, con un puntito.",
      "La cola enrollada como un caracol.",
      "Píntalo de varios colores y ponlo agarrado a una rama.",
    ],
  },
  {
    id: "bella",
    emoji: "✨",
    nombre: "Bella",
    animal: "firefly",
    a: "a firefly",
    ella: true,
    especiales: [
      "She can make her body glow in the dark.",
      "She is the smallest animal in her group.",
      "She is very brave for her size.",
      "She can fly very fast between the trees.",
      "She loves to help others find their way.",
    ],
    amigos: ["Hoot, an old owl", "Milo, a frog who is afraid of the dark", "Dot, a ladybug", "Buzz, a bee who never stops talking"],
    donde: ["in a dark forest near a pond", "in a big garden full of flowers", "in a meadow at the bottom of a hill"],
    cuando: ["on a warm summer night", "on the night of a big party", "long, long ago, when the nights were very dark"],
    problemas: [
      "Milo is lost and cannot see in the dark.",
      "Bella thinks she is too small to help anyone.",
      "Buzz and Dot argue about who should lead the way home.",
      "All the lights in the forest go out.",
    ],
    pregunta: "Why do fireflies glow?",
    porEso: "And that is why fireflies glow on summer nights.",
    titulos: ["Bella the Brave Firefly", "Bella and the Lost Frog", "The Smallest Light in the Forest", "Why Fireflies Glow"],
    dibujo: [
      "Un óvalo chiquito para el cuerpo y un círculo para la cabeza.",
      "Dos antenas finitas con una bolita en la punta.",
      "Dos alas transparentes, como gotas, arriba del cuerpo.",
      "La colita brillando: píntala de amarillo y dibuja rayitas de luz alrededor.",
      "Fondo oscuro con árboles y una laguna.",
    ],
  },
];

// Si escribe su propio animal, se usan estas listas (con {N}, {A}, {S}…).
const CUENTO_GENERICO = {
  especiales: [
    "{S} is very brave.",
    "{S} is very smart.",
    "{S} is the fastest animal in {su} home.",
    "{S} can do something that nobody else can do.",
    "{S} is always kind to others.",
  ],
  amigos: ["Pip, a little bird", "Tom, a grumpy bear", "Rosie, a funny rabbit", "Leo, a curious fox"],
  donde: ["in a big green forest", "by a river near the mountains", "on a farm", "in the ocean"],
  cuando: ["on a sunny morning", "on a stormy night", "long, long ago"],
  problemas: [
    "One of {su} friends is lost.",
    "A big storm is coming.",
    "{N} and {F} argue about something.",
    "{N} wants to do something, but everybody says {s} can't.",
  ],
  titulos: ["{N} the Brave {Acap}", "{N} and the Big Problem", "How {N} Saved the Day"],
};

// ¿Se llevan bien?
const SE_LLEVAN = [
  "They are good friends and always help each other.",
  "They don't get along at first, but in the end they become friends.",
  "Most of them get along, but one of them causes trouble.",
];

// Lecciones (la primera es la de su borrador).
const LECCIONES = [
  "Helping others and working together make us stronger.",
  "Being brave means doing the right thing, even when you are scared.",
  "Being different is special.",
  "It is always better to tell the truth.",
  "Good friends listen to each other.",
];

// Cómo empezar cada párrafo. Ella lo sigue con sus palabras.
const INICIOS = [
  "Long, long ago, there was {a} named {N}.",
  "{N} the {A} had a secret that nobody knew.",
  "Have you ever met {a} like {N}?",
  "Everything was quiet until {N} heard a strange noise.",
];
const MEDIOS = [
  "Suddenly, …",
  "But there was a big problem: …",
  "{N} and {F} did not agree. …",
  "One day, {N} asked {self} a question: …",
];
const FINALES = [
  "In the end, …",
  "Finally, {N} had a great idea: …",
  "From that day on, …",
  "{N} learned that …",
];

// Palabras que ayudan a escribir (se tocan para escucharlas).
const PALABRAS_CUENTO = {
  orden: ["First", "Then", "Next", "Suddenly", "After that", "Finally", "In the end"],
  sentimientos: ["happy", "scared", "worried", "proud", "curious", "brave", "surprised", "sad"],
};

// Lo que revisa al final, antes de entregar.
const CHECKLIST_CUENTO = [
  "Repasé las páginas 228–229 de mi libro de inglés.",
  "Parte 1 en el cuaderno: animal, 3 cosas especiales, personajes, dónde y cuándo, y la lección o explicación.",
  "Hice el dibujo de mi animal.",
  "Le puse título a mi cuento.",
  "Escribí 3 párrafos: Beginning, Middle y Ending.",
  "En el final se entiende el mensaje.",
  "Lo leí en voz alta y revisé mayúsculas y puntos.",
];
