// Ciencias naturales — los datos — Aprende con Ana Isabella
// 5 temas para 8 a 10 años. Solo cosas que tienen UNA respuesta de libro
// (nada que se discuta: el maíz botánicamente es fruto, la papa es tallo…;
// esas se dejaron afuera). Cada reto termina con un «¿Sabías que…?» (dato).
//
// Tipos de reto:
//   quiz:      pregunta y 4 opciones (la primera es la correcta; se mezclan).
//   vf:        una afirmación, verdadera o falsa.
//   clasifica: cada cosa va a su grupo (una por una).
//   ordena:    tocar los pasos en orden (vienen en el orden correcto).
// herramientas/probar-ciencias.js revisa la forma de cada uno.

const TEMAS_CIENCIAS = {
  cuerpo: { nombre: "El cuerpo humano", icono: "🫀", color: "color-rosa", detalle: "Órganos, huesos y los 5 sentidos" },
  animales: { nombre: "Los animales", icono: "🐾", color: "color-verde", detalle: "Mamíferos, aves, reptiles y qué comen" },
  plantas: { nombre: "Las plantas", icono: "🌱", color: "color-lima", detalle: "Sus partes y cómo crecen" },
  materia: { nombre: "El agua y la materia", icono: "💧", color: "color-celeste", detalle: "Sólido, líquido, gas y el ciclo del agua" },
  espacio: { nombre: "La Tierra y el espacio", icono: "🪐", color: "color-lila", detalle: "El Sol, la Luna y los planetas" },
};

const POR_PARTIDA_CIENCIAS = 8;

const RETOS_CIENCIAS = (() => {
  const quiz = (tema, pregunta, opciones, dato) => ({ tema, tipo: "quiz", pregunta, opciones, dato });
  const vf = (tema, afirmacion, verdad, dato) => ({ tema, tipo: "vf", pregunta: afirmacion, verdad, dato });
  const clasifica = (tema, pregunta, grupos, items, dato) => ({ tema, tipo: "clasifica", pregunta, grupos, items, dato });
  const ordena = (tema, pregunta, pasos, dato) => ({ tema, tipo: "ordena", pregunta, pasos, dato });

  return [
    // ---- El cuerpo humano ----
    quiz("cuerpo", "¿Qué órgano bombea la sangre por todo el cuerpo?", ["El corazón", "Los pulmones", "El estómago", "El cerebro"],
      "El corazón es un músculo más o menos del tamaño de tu puño. Late todo el día, ¡también cuando duermes!"),
    quiz("cuerpo", "¿Con qué órganos respiramos?", ["Los pulmones", "Los riñones", "El estómago", "Los huesos"],
      "Los pulmones toman el oxígeno del aire y sacan el aire que el cuerpo ya usó."),
    quiz("cuerpo", "¿Qué órgano manda sobre todo el cuerpo?", ["El cerebro", "El corazón", "La piel", "El estómago"],
      "El cerebro manda mensajes por los nervios: así mueves la mano o sientes cosquillas."),
    clasifica("cuerpo", "¿Qué parte del cuerpo usamos para cada sentido?", ["Ojos", "Oídos", "Nariz", "Lengua", "Piel"],
      [["👀 Ver los colores", "Ojos"], ["🎵 Escuchar una canción", "Oídos"], ["🌸 Oler una flor", "Nariz"], ["🍦 Saborear un helado", "Lengua"], ["🧸 Sentir lo suave", "Piel"]],
      "Tenemos cinco sentidos: vista, oído, olfato, gusto y tacto."),
    quiz("cuerpo", "¿Cuál es el órgano más grande del cuerpo?", ["La piel", "El corazón", "El cerebro", "El estómago"],
      "La piel cubre todo el cuerpo y lo protege del frío, del calor y de los gérmenes."),
    quiz("cuerpo", "¿Cuántos huesos tiene una persona adulta?", ["206", "52", "12", "1000"],
      "Los bebés nacen con unos 300 huesos, pero al crecer algunos se juntan."),
    quiz("cuerpo", "¿Cuál es el hueso más largo del cuerpo?", ["El fémur, en el muslo", "Una costilla", "La clavícula", "Un hueso del dedo"],
      "El fémur va de la cadera a la rodilla. ¡Es fortísimo!"),
    ordena("cuerpo", "Ordena el viaje de la comida por el cuerpo.", ["👄 La boca", "Un tubo: el esófago", "El estómago", "Los intestinos"],
      "La comida puede tardar uno o dos días en hacer todo ese camino."),
    vf("cuerpo", "Los dientes de leche se caen para que salgan los dientes de grande.", true,
      "Tenemos 20 dientes de leche. De grandes llegamos a tener 32."),
    vf("cuerpo", "El corazón está en la panza.", false,
      "Está en el pecho, un poquito hacia la izquierda, protegido por las costillas."),
    vf("cuerpo", "Los músculos nos ayudan a movernos.", true,
      "Cuando corres, los músculos tiran de los huesos como si fueran cuerdas."),
    quiz("cuerpo", "¿Qué huesos protegen al cerebro?", ["El cráneo", "Las costillas", "La rodilla", "Los dedos"],
      "El cráneo es como un casco de hueso. Las costillas protegen el corazón y los pulmones."),
    clasifica("cuerpo", "¿Esto cuida tu cuerpo o no lo cuida?", ["Lo cuida", "No lo cuida"],
      [["🥦 Comer verduras", "Lo cuida"], ["💧 Tomar agua", "Lo cuida"], ["🍭 Comer dulces todo el día", "No lo cuida"], ["🛌 Dormir temprano", "Lo cuida"], ["📱 Pantallas hasta muy tarde", "No lo cuida"], ["🧼 Lavarse las manos", "Lo cuida"]],
      "Los niños de tu edad necesitan dormir entre 9 y 12 horas."),
    quiz("cuerpo", "¿Qué te ayuda a tener los dientes sanos?", ["Cepillarlos después de comer", "Comer muchos dulces", "No ir nunca al dentista", "Cepillarlos una vez por semana"],
      "Cepíllalos por lo menos dos veces al día, y antes de dormir."),

    // ---- Los animales ----
    clasifica("animales", "¿Qué clase de animal es?", ["Mamífero", "Ave", "Reptil", "Pez"],
      [["🐬 Delfín", "Mamífero"], ["🐧 Pingüino", "Ave"], ["🐢 Tortuga", "Reptil"], ["🦈 Tiburón", "Pez"], ["🦇 Murciélago", "Mamífero"], ["🐊 Cocodrilo", "Reptil"]],
      "El delfín y el murciélago son mamíferos: de bebés toman leche de su mamá."),
    quiz("animales", "¿Cuál de estos animales es un anfibio?", ["🐸 La rana", "🐍 La serpiente", "🐟 El pez", "🦎 La iguana"],
      "Los anfibios nacen en el agua (los renacuajos) y de grandes pueden vivir también fuera de ella."),
    vf("animales", "La araña es un insecto.", false,
      "Los insectos tienen 6 patas. La araña tiene 8: es un arácnido."),
    quiz("animales", "¿Cuántas patas tiene un insecto?", ["6", "8", "4", "10"],
      "Hormigas, abejas, mariposas y mariquitas: todas tienen 6 patas."),
    vf("animales", "La ballena respira aire, como nosotras.", true,
      "Sube a la superficie a respirar por un agujero que tiene arriba de la cabeza."),
    clasifica("animales", "¿Qué come cada animal?", ["Plantas (herbívoro)", "Carne (carnívoro)", "De todo (omnívoro)"],
      [["🐄 Vaca", "Plantas (herbívoro)"], ["🦁 León", "Carne (carnívoro)"], ["🐻 Oso", "De todo (omnívoro)"], ["🐰 Conejo", "Plantas (herbívoro)"], ["🦈 Tiburón", "Carne (carnívoro)"], ["🐷 Cerdo", "De todo (omnívoro)"]],
      "Las personas también somos omnívoras: comemos plantas y carne."),
    ordena("animales", "Ordena la vida de la mariposa.", ["🥚 Huevo", "🐛 Oruga", "Crisálida", "🦋 Mariposa"],
      "A ese cambio tan grande se le llama metamorfosis."),
    ordena("animales", "Ordena la vida de la rana.", ["Huevos en el agua", "Renacuajo", "Renacuajo con patitas", "🐸 Rana"],
      "La rana también hace metamorfosis: el renacuajo pierde la cola y le salen las patas."),
    quiz("animales", "¿Cuál es un mamífero que vuela?", ["🦇 El murciélago", "🦅 El águila", "🐝 La abeja", "🦜 El loro"],
      "El murciélago es el único mamífero que vuela de verdad."),
    vf("animales", "El pingüino es un ave aunque no vuela.", true,
      "Tiene plumas y pone huevos. Usa sus alas para nadar."),
    quiz("animales", "¿Qué tienen todas las aves?", ["Plumas", "Pelo", "Escamas", "Aletas"],
      "Todas las aves tienen plumas y pico, y ponen huevos."),
    vf("animales", "Los peces respiran con branquias.", true,
      "Las branquias sacan el oxígeno que hay en el agua."),
    quiz("animales", "En la cadena 🌿 pasto → 🐰 conejo → 🦊 zorro, ¿quién se come al conejo?", ["El zorro", "El pasto", "Nadie", "El sol"],
      "Las cadenas de alimento empiezan con una planta, que hace su comida con la luz del Sol."),
    vf("animales", "El tiburón es un mamífero.", false,
      "Es un pez: respira con branquias."),

    // ---- Las plantas ----
    ordena("plantas", "Ordena cómo crece una planta.", ["🌰 Semilla", "🌱 Brote", "🪴 Planta", "🌸 Flor", "🍎 Fruto"],
      "Dentro del fruto vienen las semillas de nuevas plantas."),
    quiz("plantas", "¿Qué parte de la planta toma agua del suelo?", ["La raíz", "La flor", "La hoja", "El fruto"],
      "Las raíces también sujetan la planta para que el viento no se la lleve."),
    quiz("plantas", "¿Qué necesitan las plantas para hacer su alimento?", ["Luz del sol, agua y aire", "Solo tierra", "Oscuridad", "Dulces"],
      "A eso se le llama fotosíntesis: con luz, agua y aire hacen su comida y sueltan oxígeno."),
    vf("plantas", "Las plantas sueltan oxígeno, el aire que respiramos.", true,
      "Por eso los bosques son tan importantes para el planeta."),
    quiz("plantas", "¿Qué parte lleva el agua de la raíz a las hojas?", ["El tallo", "La flor", "La semilla", "El fruto"],
      "El tronco de un árbol es su tallo, ¡un tallo gigante!"),
    clasifica("plantas", "¿Qué parte de la planta nos comemos?", ["Raíz", "Hoja", "Fruto", "Semilla"],
      [["🥕 Zanahoria", "Raíz"], ["🥬 Lechuga", "Hoja"], ["🍎 Manzana", "Fruto"], ["🍅 Tomate", "Fruto"], ["🥜 Maní", "Semilla"], ["🫘 Frijoles", "Semilla"]],
      "El tomate es un fruto: por dentro tiene semillas."),
    vf("plantas", "Los cactus guardan agua en su tallo para los días secos.", true,
      "Por eso pueden vivir en el desierto, donde casi no llueve."),
    quiz("plantas", "¿Para qué le sirve la flor a la planta?", ["Para hacer semillas", "Para tomar agua", "Para sujetarse", "Para nada"],
      "Las abejas llevan el polen de flor en flor y así se forman las semillas."),
    quiz("plantas", "¿De qué color es la clorofila, lo que usan las hojas para atrapar la luz?", ["Verde", "Azul", "Rojo", "Negro"],
      "La clorofila es lo que hace que las hojas sean verdes."),
    vf("plantas", "Todas las plantas tienen flores.", false,
      "Los helechos y los musgos no tienen flores."),
    quiz("plantas", "¿Qué le pasa a una planta que pasa muchos días sin luz?", ["Se pone débil y amarilla", "Crece más verde", "Da más frutos", "No le pasa nada"],
      "Sin luz no puede hacer su alimento."),
    vf("plantas", "Las raíces sujetan la planta al suelo.", true,
      "Las raíces de muchos árboles llegan más lejos que sus ramas."),
    quiz("plantas", "¿Qué animal ayuda a las flores a hacer semillas?", ["🐝 La abeja", "🦈 El tiburón", "🐟 El pez", "🐢 La tortuga"],
      "Las mariposas y los colibríes también llevan polen de flor en flor."),

    // ---- El agua y la materia ----
    clasifica("materia", "¿Es sólido, líquido o gas?", ["Sólido", "Líquido", "Gas"],
      [["🧊 Hielo", "Sólido"], ["💧 Agua", "Líquido"], ["♨️ Vapor", "Gas"], ["🪨 Piedra", "Sólido"], ["🥛 Leche", "Líquido"], ["🎈 El aire de un globo", "Gas"]],
      "El agua puede estar en los tres: hielo, agua y vapor."),
    quiz("materia", "¿A cuántos grados se congela el agua?", ["0 °C", "100 °C", "50 °C", "10 °C"],
      "Por debajo de 0 °C el agua se vuelve hielo."),
    quiz("materia", "¿A cuántos grados hierve el agua?", ["100 °C", "0 °C", "37 °C", "1000 °C"],
      "A la orilla del mar hierve a 100 °C. En las montañas altas, un poquito antes."),
    ordena("materia", "Ordena el ciclo del agua.", ["☀️ El Sol calienta el agua del mar", "♨️ El agua se evapora", "☁️ Se forman las nubes", "🌧️ Llueve"],
      "Después el agua corre por los ríos hasta el mar… ¡y el ciclo vuelve a empezar!"),
    quiz("materia", "Cuando el hielo se derrite, se convierte en…", ["Líquido", "Gas", "Piedra", "Un sólido más duro"],
      "Pasar de sólido a líquido se llama fusión."),
    quiz("materia", "El sol secó el charco. ¿Qué pasó con el agua?", ["Se evaporó", "Se congeló", "Se volvió piedra", "Se fue debajo de la tierra para siempre"],
      "El agua se volvió vapor y subió al aire. Algún día será parte de una nube."),
    vf("materia", "El aire es un gas: no lo vemos, pero ocupa lugar.", true,
      "Por eso un globo se infla cuando le soplas aire."),
    quiz("materia", "¿Qué pasa cuando el vapor de la ducha toca el espejo frío?", ["Se vuelve gotitas de agua", "Se vuelve hielo", "Se vuelve humo", "Desaparece"],
      "Pasar de gas a líquido se llama condensación. ¡Así se forman también las nubes!"),
    vf("materia", "La mayor parte de la Tierra está cubierta de agua.", true,
      "Casi tres cuartas partes. Y casi toda es agua salada, del mar."),
    clasifica("materia", "¿Flota o se hunde en el agua?", ["Flota", "Se hunde"],
      [["🪵 Madera", "Flota"], ["🪙 Moneda", "Se hunde"], ["🧊 Hielo", "Flota"], ["🔑 Llave", "Se hunde"], ["🦆 Patito de hule", "Flota"], ["🪨 Piedra", "Se hunde"]],
      "El hielo flota porque es más liviano que un pedazo de agua del mismo tamaño."),
    quiz("materia", "¿Cuál tiene forma propia y no se derrama?", ["Un sólido", "Un líquido", "Un gas", "Ninguno"],
      "Los líquidos toman la forma del vaso; los gases llenan todo el lugar."),
    vf("materia", "Cuando el agua se congela, ocupa menos lugar.", false,
      "Al congelarse, el agua se agranda un poquito: por eso una botella muy llena puede romperse en el congelador."),
    vf("materia", "Los líquidos toman la forma del vaso donde los pones.", true,
      "El mismo jugo es alto en un vaso finito y bajito en un plato."),
    quiz("materia", "¿Por qué hay que cuidar el agua?", ["Porque el agua limpia para tomar es poca", "Porque sobra", "Porque es azul", "Porque no sirve para nada"],
      "Cerrar la llave mientras te cepillas los dientes ahorra muchísima agua."),

    // ---- La Tierra y el espacio ----
    ordena("espacio", "Ordena los primeros planetas, del más cercano al Sol al más lejano.", ["Mercurio", "Venus", "Tierra", "Marte"],
      "Después siguen Júpiter, Saturno, Urano y Neptuno."),
    quiz("espacio", "¿Cuál es el planeta más grande?", ["Júpiter", "La Tierra", "Marte", "Mercurio"],
      "Dentro de Júpiter cabrían más de mil Tierras."),
    quiz("espacio", "¿Cuántos planetas tiene el sistema solar?", ["8", "9", "5", "12"],
      "Plutón antes era el noveno; ahora se le dice planeta enano."),
    vf("espacio", "El Sol es una estrella.", true,
      "Es la estrella más cercana a la Tierra; por eso la vemos tan grande y brillante."),
    vf("espacio", "La Luna tiene luz propia.", false,
      "La Luna refleja la luz del Sol, como un espejo."),
    quiz("espacio", "¿Por qué hay día y noche?", ["Porque la Tierra gira sobre sí misma", "Porque el Sol se apaga", "Porque la Luna tapa al Sol", "Por las nubes"],
      "La Tierra da una vuelta completa sobre sí misma en un día: 24 horas."),
    quiz("espacio", "¿Cuánto tarda la Tierra en dar la vuelta al Sol?", ["Un año", "Un día", "Una semana", "Un mes"],
      "Unos 365 días. Por eso, cada cuatro años hay un año bisiesto con un día más."),
    quiz("espacio", "¿Qué planeta es conocido como el planeta rojo?", ["Marte", "Venus", "Neptuno", "Saturno"],
      "Marte es rojo porque su suelo tiene mucho óxido, como un clavo oxidado."),
    vf("espacio", "Saturno es el único planeta con anillos.", false,
      "Júpiter, Urano y Neptuno también tienen, pero los de Saturno son los más grandes y brillantes."),
    quiz("espacio", "¿Qué planeta está más cerca del Sol?", ["Mercurio", "La Tierra", "Neptuno", "Júpiter"],
      "Mercurio es el más chiquito de los planetas."),
    clasifica("espacio", "¿Es una estrella, un planeta o un satélite?", ["Estrella", "Planeta", "Satélite"],
      [["☀️ El Sol", "Estrella"], ["🌍 La Tierra", "Planeta"], ["🌙 La Luna", "Satélite"], ["🔴 Marte", "Planeta"], ["🪐 Saturno", "Planeta"]],
      "Un satélite da vueltas alrededor de un planeta, como la Luna alrededor de la Tierra."),
    quiz("espacio", "¿En qué año caminó una persona por la Luna por primera vez?", ["1969", "1492", "2020", "1810"],
      "Fue el astronauta Neil Armstrong, en la misión Apolo 11."),
    vf("espacio", "En el espacio no hay aire para respirar.", true,
      "Por eso los astronautas usan trajes con oxígeno."),
    quiz("espacio", "¿Cuál es el planeta más caliente?", ["Venus", "Mercurio", "Marte", "La Tierra"],
      "Aunque Mercurio está más cerca del Sol, las nubes gruesas de Venus atrapan el calor."),
  ].map((r, i) => ({ ...r, id: `${r.tema}-${i + 1}` }));
})();

if (typeof module !== "undefined") module.exports = { TEMAS_CIENCIAS, POR_PARTIDA_CIENCIAS, RETOS_CIENCIAS };
