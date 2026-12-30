import { verifiedSourceCues } from './recording-source-verified-cues.js';
import { t28StageCues } from './recording-t28-stage-cues.js';
import { geminiCourseDiagrams } from './gemini-course-assets.js';
import { r058PoleVisual, r058PoleCues } from './recording-r058.js';
import { r057TravelVisual, r057TravelCues } from './recording-r057.js';
import { r055RooftopVisual, r055RooftopCues } from './recording-r055.js';
import { r053TheaterVisual, r053TheaterCues } from './recording-r053.js';
import { r052DreamVisual, r052DreamCues } from './recording-r052.js';
import { r051StraitVisual, r051StraitCues } from './recording-r051.js';
import { r050PhoneVisual, r050PhoneCues } from './recording-r050.js';
import { r044ComparingVisual, r044ComparingCues } from './recording-r044.js';
import { r049MeasureVisual, r049MeasureCues } from './recording-r049.js';
// Original recording clock, not an excerpt/edited clock. Stable Gemini label IDs.
// T25 subsegments from source chunks C010–C011, checked against the Spanish audio timestamps.
const t25DaatPipeline = 'A01-S02-D01';
const t25DaatVisual = {
  id:'T25-DAAT-PIPELINE',
  variant:'imported',
  url:'/visuals/t25-daat-pipeline.svg',
  order:['sense_input','relevance_sorting','background_noise','memory_categorization'],
  labels:[
    {id:'sense_input',x_pct:14.625,y_pct:22.2,en:'Signals arrive',es:'Llegan señales',
      detail:{en:'The senses pick up touch as well as sights and sounds.',es:'Los sentidos registran el tacto además de las imágenes y los sonidos.'}},
    {id:'relevance_sorting',x_pct:43.25,y_pct:28.7,en:'Sort what matters',es:'Filtrar lo que importa',
      detail:{en:'The mind marks some information as important and leaves the rest in the background.',es:'La mente marca cierta información como importante y deja lo demás en segundo plano.'}},
    {id:'background_noise',x_pct:58,y_pct:72.7,en:'Leave it in the background',es:'Dejar en segundo plano',
      detail:{en:'The feel of the chair or the itch from a sock can go unnoticed.',es:'La textura de la silla o la picazón de un calcetín pueden pasar inadvertidas.'}},
    {id:'memory_categorization',x_pct:81.53,y_pct:25.1,en:'Keep some in memory',es:'Guardar en la memoria',
      detail:{en:'The class compares storing information to saving it on a computer.',es:'La clase compara guardar lo importante con almacenarlo en una computadora.'}}
  ],
  en:{title:'From sensation to memory',alt:'Signals such as the feel of a chair or sock enter a filter. One branch fades away and another goes to storage.',note:'Not every sensation gets stored. The branch shows where signals go.'},
  es:{title:'De los sentidos a la memoria',alt:'Señales como el roce de una silla o un calcetín llegan a un filtro. Una rama se desvanece; la otra lleva a la memoria.',note:'No guardamos todas las señales que nos llegan.'}
};
const t25DaatCues = new Map([
  ['T25-B19', [
    [893.97, 'sense_input'], // "coleccionar datos", then the senses
  ]],
  ['T25-B20', [
    [908, 'relevance_sorting'], // "segundo paso ... procesar"
    [911.56, 'background_noise'], // most input is ignored: chair and socks
  ]],
  ['T25-B21', [
    [932.94, 'background_noise'], // continues "ignorar, no las guardas"
    [940.32, 'relevance_sorting'], // "pasan el filtro ... importante"
  ]],
  ['T25-B22', [
    [944.74, 'relevance_sorting'], // importance / data retained instead of ignored
    [949.84, 'memory_categorization'], // "los pasan a ... memoria"; RAM/disk analogy
  ]],
]);

// The source uses voice-over and a film cutaway, not A01's generic prop metaphor.
const t25StageSection = 'A01-S05-D01';
const t25StageVisual = {
  id:'T25-INNER-STAGE',
  variant:'imported',
  url:'/visuals/t25-inner-stage.svg',
  order:['visible_dialogue','unseen_voice','cutaway','viewer','inner_rehearsal'],
  labels:[
    {id:'visible_dialogue',x_pct:24.5,y_pct:18.8,en:'Dialogue on screen',es:'Diálogo en escena',
      detail:{en:'You see the characters who are speaking in the scene.',es:'Ves a los personajes que están hablando en la escena.'}},
    {id:'unseen_voice',x_pct:77.9,y_pct:16.7,en:'Voice-over',es:'Voz en off',
      detail:{en:'You hear a voice without seeing who is speaking.',es:'Oyes una voz sin ver a quien habla.'}},
    {id:'cutaway',x_pct:61,y_pct:56.5,en:'A scene apart',es:'Un corte de escena',
      detail:{en:'The film cuts to something outside the scene taking place now.',es:'La película corta a algo que no está ocurriendo en la escena del presente.'}},
    {id:'viewer',x_pct:24.8,y_pct:71.5,en:'What the viewer sees',es:'Lo que ve quien mira',
      detail:{en:'The viewer can see the cutaway even when the characters in the main scene do not.',es:'Quien mira puede ver ese corte, aunque los personajes de la escena principal no lo vean.'}},
    {id:'inner_rehearsal',x_pct:81.1,y_pct:63.1,en:'Imagine saying it',es:'Imaginar decirlo',
      detail:{en:'You can imagine saying something without actually saying it.',es:'Puedes imaginar que dices algo sin llegar a decirlo.'}}
  ],
  en:{title:'The stage inside',alt:'Characters speak in a framed scene. A waveform outside the frame is heard but has no visible speaker. The viewer sees a separate scene in a dashed frame.',note:'A film can show, let you hear, or cut away. The class uses these as images of inner experience.'},
  es:{title:'El escenario por dentro',alt:'Los personajes hablan dentro de un marco. Una onda fuera del marco representa una voz sin hablante visible. Quien mira también ve un cuadro aparte, en una línea discontinua.',note:'Una película puede mostrar, dejarte oír o cortar a otra escena. La clase lo usa como imagen de la experiencia interior.'}
};

const t25StageCues = new Map([
  ['T25-B17', [
    [820.31, 'unseen_voice'], // "voz en off"
    [828.83, 'visible_dialogue'], // "hablan los personajes"
    [839.59, 'unseen_voice'], // "lo que se escucha ... no se ve nadie diciendo"
  ]],
  ['T25-B18', [
    [842.15, 'unseen_voice'], // continuation of the previous sentence
    [845.33, 'cutaway'], // "o como los flashback"
    [854.19, 'viewer'], // "observador ... algo que los personajes ... no [ven]"
    [868.24, 'inner_rehearsal'], // "te imaginas diciendo algo"
  ]],
]);

const t25Groups = [
  {canonical:t25DaatPipeline, visual:t25DaatVisual, cues:t25DaatCues},
  {canonical:t25StageSection, visual:t25StageVisual, cues:t25StageCues},
];
// Exact example from T27-B34: a relation changes, not the shape/material of its cup.
const t27CupVisual = {
  id:'T27-CUP-OWNERSHIP',
  variant:'imported',
  url:'/visuals/t27-cup-ownership.svg',
  order:['same_cup','ownership','responsibility'],
  labels:[
    {id:'same_cup',x_pct:24,y_pct:13.5,en:'The same cup before and after',es:'La misma taza antes y después',
      detail:{en:'There is no new mark on the cup that tells you who owns it.',es:'No aparece en la taza una marca nueva que diga a quién pertenece.'}},
    {id:'ownership',x_pct:75.56,y_pct:69.2,en:'A different relationship',es:'Una relación distinta',
      detail:{en:'The cup now belongs to you, even though nothing physical changed.',es:'Ahora la taza te pertenece, aunque no haya cambiado nada físico.'}},
    {id:'responsibility',x_pct:47.5,y_pct:70.4,en:'A question of responsibility',es:'Una cuestión de responsabilidad',
      detail:{en:'If someone trips over the cup, the teacher asks us to consider responsibility.',es:'Si alguien tropieza con la taza, el maestro plantea la cuestión de quién responde.'}}
  ],
  en:{title:'The cup and its owner',alt:'Two identical cups flank a before-and-after arrow. A line links the second cup to a person; a question mark stands for a question of responsibility.',note:'Owning the cup changes your relationship to it, not the cup itself.'},
  es:{title:'La taza y su dueño',alt:'Dos tazas idénticas marcan el antes y el después. Una línea une la segunda taza a una persona y un signo de interrogación señala una cuestión de responsabilidad.',note:'Ser dueño de la taza cambia tu relación con ella, no la taza.'}
};
const t27CupCues = new Map([
  ['T27-B34', [
    [1833.83, 'ownership'], // "I acquire" it
    [1853.35, 'same_cup'], // "where ... is my name in this cup?"
    [1862.04, 'responsibility'], // "implications ... somebody trips over my cup"
    [1890.01, 'ownership'], // possession as a real, non-measurable relation, in the class's terms
  ]],
]);

// Ink can carry an idea without being the idea. Sunset is an illustration, not a quotation.
const t27MarksVisual = {
  id:'T27-MARKS-AND-MEANING',
  variant:'imported',
  url:'/visuals/t27-marks-and-meaning.svg',
  order:['physical_marks','conveys_meaning','idea_understood'],
  labels:[
    {id:'physical_marks',x_pct:23.4,y_pct:17.1,en:'Marks on paper',es:'Marcas en el papel',
      detail:{en:'You can see and touch the page and the ink on it.',es:'Puedes ver y tocar el papel y la tinta.'}},
    {id:'conveys_meaning',x_pct:47.5,y_pct:42.3,en:'The marks carry an idea',es:'Las marcas transmiten una idea',
      detail:{en:'Someone can convey an idea by making marks that another person understands.',es:'Alguien puede transmitir una idea con marcas que otra persona entiende.'}},
    {id:'idea_understood',x_pct:75,y_pct:15.3,en:'The idea is not the ink',es:'La idea no es la tinta',
      detail:{en:'For example, reading the word “sunset” can bring the idea to mind. The idea is not made of ink.',es:'Por ejemplo, leer la palabra inglesa “sunset” puede hacerte pensar en una puesta de sol. Esa idea no está hecha de tinta.'}}
  ],
  en:{title:'Marks and meaning',alt:'A page with the word Sunset points to a reader picturing a sun on the horizon. The visible marks are not the idea that the reader understands.',note:'The sunset is an illustration of the distinction the class makes.'},
  es:{title:'Marcas y significado',alt:'Una página con la palabra inglesa Sunset apunta a una persona que imagina el sol en el horizonte. Las marcas visibles no son la idea que la persona entiende.',note:'La puesta de sol ilustra la distinción que hace la clase.'}
};
const t27MarksCues = new Map([
  ['T27-B32', [
    [1735.97, 'physical_marks'], // "scratches on a piece of paper"
    [1742.73, 'idea_understood'], // "information is a conceptual thing"
    [1751.57, 'conveys_meaning'], // "physical things can contain information"
  ]],
]);

// Source exact: the teacher names the three symbols, then places them in a kingdom metaphor.
const t39MelechVisual = {
  id:'T39-MELECH-KINGDOM',
  variant:'imported',
  url:'/visuals/t39-melech-kingdom.svg',
  order:['moach','lev','kaved','kingdom'],
  labels:[
    {id:'moach',x_pct:17.56,y_pct:47.3,en:'Moach · brain',es:'Moach · cerebro',
      detail:{en:'The teacher starts with Moach, the word for brain.',es:'La clase empieza por Moach, la palabra para cerebro.'}},
    {id:'lev',x_pct:50.1,y_pct:47.3,en:'Lev · heart',es:'Lev · corazón',
      detail:{en:'Lev is the second name in this model: heart.',es:'El segundo nombre de este modelo es Lev: corazón.'}},
    {id:'kaved',x_pct:82.56,y_pct:47.3,en:'Kaved · liver',es:'Kaved · hígado',
      detail:{en:'Kaved means liver. The three Hebrew initials form Melech.',es:'Kaved significa hígado. Las tres iniciales hebreas forman Melech.'}},
    {id:'kingdom',x_pct:50.1,y_pct:7.4,en:'Melech · king',es:'Melech · rey',
      detail:{en:'The class compares directing our own inner world to governing a kingdom.',es:'La clase compara dirigir el mundo interior con gobernar un reino.'}}
  ],
  en:{title:'Melech and the inner kingdom',alt:'A crown joins symbols for brain, heart and liver to represent the three names in the teaching model.',note:'A model of inner life, not an anatomical diagram.'},
  es:{title:'Melech y el reino interior',alt:'Una corona agrupa símbolos de cerebro, corazón e hígado para representar los tres nombres que usa el maestro.',note:'Un modelo de la vida interior, no un esquema anatómico.'}
};
const t39MelechCues = new Map([
  ['T39-B04', [
    [280.92, 'moach'], // "moaj, cerebro"
    [284.76, 'lev'], // "lev, que es el corazón"
    [287.94, 'kaved'], // "el hígado"
    [291.74, 'kingdom'], // "melech" then explicit governance metaphor
  ]],
]);

// The class compares vocabularies and speaks of possible overlap, not identical levels.
const t39NoticingVisual = {
  id:'T39-NOTICING-AUTOPILOT',
  variant:'imported',
  url:'/visuals/t39-noticing-autopilot.svg',
  order:['tradition','psychology','comparison','seeing_habits'],
  labels:[
    {id:'tradition',x_pct:23.625,y_pct:13.4,en:'The earlier teaching models',es:'Los modelos anteriores',
      detail:{en:'The class is comparing ways of describing inner life, not matching every category.',es:'La clase compara formas de describir la vida interior, sin emparejar cada categoría.'}},
    {id:'psychology',x_pct:76.375,y_pct:13.4,en:'Conscious and subconscious',es:'Consciente y subconsciente',
      detail:{en:'The teacher introduces conscious and subconscious as terms used in psychology.',es:'El maestro introduce «consciente» y «subconsciente» como términos de la psicología.'}},
    {id:'comparison',x_pct:50,y_pct:42.4,en:'Possible overlap',es:'Un posible terreno común',
      detail:{en:'The teacher suggests that some ideas overlap, not that all the categories match.',es:'El maestro sugiere que algunas ideas coinciden, no que todas las categorías sean equivalentes.'}},
    {id:'seeing_habits',x_pct:50,y_pct:59.6,en:'Notice what runs automatically',es:'Notar lo que hacemos en automático',
      detail:{en:'Noticing an automatic reaction is the first step toward responding less automatically.',es:'Notar una reacción automática es el primer paso para no responder siempre en automático.'}}
  ],
  en:{title:'Different maps, a common question',alt:'Two separate diagrams lead to a shared eye that notices a repeated path. The diagrams are not matched to each other.',note:'The class suggests possible overlap. The practical question is what we do without noticing.'},
  es:{title:'Distintos mapas, una pregunta en común',alt:'Dos mapas separados llevan a un ojo que observa un recorrido repetido. Los mapas no se emparejan entre sí.',note:'La clase plantea un posible terreno común. La pregunta práctica es qué hacemos sin notarlo.'}
};
const t39NoticingCues = new Map([
  ['T39-B05', [
    [337.58, 'psychology'], // "consciente ... subconsciente"
    [354.25, 'comparison'], // "overlap ... un espacio en común"
    [366.65, 'seeing_habits'], // "concientizar" and being less automatic
  ]],
]);

// The initial class passage connects the work of the Mishkan and stopping on Shabbat.
const r040SanctuaryVisual = {
  id:'R040-SANCTUARY-TIME',
  variant:'imported',
  url:'/visuals/r040-sanctuary-time.svg',
  order:['mishkan','work','shabbat'],
  labels:[
    {id:'mishkan',x_pct:23.625,y_pct:18.2,en:'Mishkan: a sanctuary in space',es:'Mishkán: un santuario en el espacio',
      detail:{en:'The Mishkan is a place of encounter.',es:'El Mishkán es un lugar de encuentro.'}},
    {id:'work',x_pct:50.2,y_pct:37.1,en:'The kinds of work connect them',es:'Los tipos de trabajo los relacionan',
      detail:{en:'The teacher connects the work of building the Mishkan to the kinds of work set aside on Shabbat.',es:'El maestro relaciona la construcción del Mishkán con los tipos de trabajo de los que nos abstenemos en Shabat.'}},
    {id:'shabbat',x_pct:85.625,y_pct:29.6,en:'Shabbat: a sanctuary in time',es:'Shabat: un santuario en el tiempo',
      detail:{en:'In place there is a sanctuary to go to; in time, there is a moment to stop.',es:'En el espacio hay un santuario al que ir; en el tiempo, un momento para detenerse.'}}
  ],
  en:{title:'A sanctuary in space and time',alt:'A tent represents the Mishkan. The kinds of work involved in its construction connect to a week with a marked pause for Shabbat.',note:'The classroom comparison is between a place of encounter and a time set apart.'},
  es:{title:'Un santuario en el espacio y en el tiempo',alt:'Una tienda representa el Mishkán. Los tipos de trabajo de su construcción se relacionan con la pausa de Shabat en la semana.',note:'La clase compara un lugar de encuentro con un tiempo que se aparta.'}
};
const r040SanctuaryCues = new Map([
  ['EMU-L26-R040-B03', [
    [52.26,'mishkan'],
    [64.30,'work'],
    [94.40,'shabbat'],
  ]],
]);

// Same teaching as Spanish T20-B66. This original-clock adaptation avoids both
// the Spanish labels and numeric claims not spoken in the English class.
const r040ArkVisual = {
  id:'R040-ARK-MEASURE',variant:'imported',url:'/visuals/r040-ark-measure.svg',
  order:['room','ark','clearances'],
  labels:[
    {id:'room',x_pct:72,y_pct:14.4,en:'The whole chamber',es:'Toda la sala',
      detail:{en:'The upper bar gives the full span between the interior walls.',es:'La barra superior representa toda la distancia entre las paredes interiores.'}},
    {id:'ark',x_pct:50,y_pct:45.5,en:'The Ark stands inside',es:'El Arón está adentro',
      detail:{en:'The Ark has a place and dimensions of its own.',es:'El Arón tiene un lugar y dimensiones propias.'}},
    {id:'clearances',x_pct:27,y_pct:79.8,en:'The two clear spaces',es:'Los dos espacios libres',
      detail:{en:'In the tradition retold here, the spaces on either side already account for the whole room. No extra width is counted for the Ark.',es:'Según la tradición que se relata, los espacios libres a ambos lados ya suman la medida de toda la sala. No se añade el ancho del Arón.'}}
  ],
  en:{title:'The Ark and the measure of the room',alt:'The room plan shows the Ark. The upper bar spans the room; the two pieces below meet and reach the same endpoints.',note:'The bars compare measures in the rabbinic account; the room plan shows location, not scale.'},
  es:{title:'El Arón y la medida de la sala',alt:'El plano muestra el Arón. La barra superior abarca la sala; las dos piezas de abajo se unen y llegan a los mismos extremos.',note:'Las barras comparan las medidas del relato rabínico; el plano muestra dónde está el Arón, no su tamaño a escala.'}
};
const r040ArkCues=new Map([['EMU-L26-R040-B05',[[175.58,'room'],[196.40,'ark'],[205.68,'clearances']]]]);

// Compare the two conditions described in Pirkei Avot, not a reconstructed floor plan.
const r040BowingVisual = {
  id:'R040-ROOM-TO-BOW',variant:'imported',url:'/visuals/r040-room-to-bow.svg',
  order:['standing','bowing'],
  labels:[
    {id:'standing',x_pct:25,y_pct:52,en:'Standing shoulder to shoulder',es:'De pie, hombro con hombro',
      detail:{en:'The people standing in the Temple had very little room between them.',es:'Las personas que estaban de pie en el Templo tenían muy poco espacio entre sí.'}},
    {id:'bowing',x_pct:74,y_pct:60,en:'Room for each person to bow',es:'Espacio para que cada persona se postre',
      detail:{en:'In the Mishnah’s account, everyone has room to bow fully even though they were standing packed together.',es:'Según la Mishná, todos tienen espacio para postrarse por completo aunque antes estaban de pie muy juntos.'}}
  ],
  en:{title:'Standing crowded, room to bow',alt:'Two views of the same space. Four figures stand shoulder to shoulder on the left. The same four have each been given room to bow on the right.',note:'The Mishnah describes this as a miracle in the Temple. The two views compare what it says, not how it happened.'},
  es:{title:'Apretados de pie, con espacio para postrarse',alt:'Dos vistas del mismo espacio: a la izquierda, cuatro personas están de pie hombro con hombro; a la derecha, cada una de esas mismas personas tiene espacio para postrarse.',note:'La Mishná lo presenta como un milagro del Templo. Las dos vistas comparan lo que se describe, no cómo ocurrió.'}
};
const r040BowingCues=new Map([['EMU-L26-R040-B07',[[310.82,'standing'],[317.98,'bowing']]]]);

// Gittin's image, not a depiction of the territory or of animal-skin preparation.
const r040TzviVisual = {
  id:'R040-ERETZ-TZVI',variant:'imported',url:'/visuals/r040-eretz-tzvi.svg',
  order:['deer','fold','inhabitants'],
  labels:[
    {id:'deer',x_pct:21,y_pct:26,en:'A deer in the comparison',es:'Un ciervo en la comparación',
      detail:{en:'The class explains the name Eretz Tzvi by telling a rabbinic comparison to a deer.',es:'La clase explica el nombre Éretz Tzví con una comparación rabínica con un ciervo.'}},
    {id:'fold',x_pct:72,y_pct:29,en:'The compact fold',es:'El pliegue recogido',
      detail:{en:'The rabbinic story speaks of a deer’s hide that no longer fits once detached. A small fold inside a wider outline represents that idea.',es:'El relato rabínico dice que la piel del ciervo, una vez separada, ya no le queda. El pliegue dentro de un contorno más amplio representa esa imagen.'}},
    {id:'inhabitants',x_pct:55,y_pct:77,en:'A place with room for its people',es:'Un lugar con espacio para su gente',
      detail:{en:'The text compares the land of Israel to the deer: it makes room when inhabited and contracts when empty. Here the image is about making room, not measuring territory.',es:'El texto compara la tierra de Israel con el ciervo: se ensancha cuando está habitada y se recoge cuando queda vacía. La imagen habla de hacer espacio, no de medir territorio.'}}
  ],
  en:{title:'Eretz Tzvi: a place that makes room',alt:'A whole deer and a fabric sketch sit above a shared landscape. The wider fabric outline returns below as land making room for people and homes.',note:'This is a rabbinic comparison from Gittin, not a wildlife claim, a map, or a prediction about population or borders.'},
  es:{title:'Éretz Tzví: un lugar que hace espacio',alt:'Un ciervo y un pliegue de tela aparecen sobre un paisaje compartido. El contorno amplio de la tela reaparece abajo como un lugar con espacio para gente y viviendas.',note:'Es una comparación rabínica de Guitín, no una observación zoológica, un mapa ni un pronóstico sobre la población o las fronteras.'}
};
const r040TzviCues=new Map([['EMU-L26-R040-B09',[[261.34,'deer'],[263.52,'fold'],[277.84,'inhabitants']]]]);

// The class distinguishes the heart's intentions, their outward effect and a pause in that interaction.
const r040HeartVisual = {
  id:'R040-HEART-AND-ACTION',variant:'imported',url:'/visuals/r040-heart-and-action.svg',
  order:['intention','effect','pause'],
  labels:[
    {id:'intention',x_pct:26.5,y_pct:32.2,en:'Where action begins',es:'Donde nace una acción',
      detail:{en:'A desire or a need can move us to act.',es:'Un deseo o una necesidad puede llevarnos a actuar.'}},
    {id:'effect',x_pct:60,y_pct:36.1,en:'What the action changes',es:'Lo que cambia al actuar',
      detail:{en:'The upper hand drops a pebble. The ripples show what an action changes outside the person.',es:'La mano de arriba deja caer una piedra. Las ondas muestran el efecto de una acción en el mundo exterior.'}},
    {id:'pause',x_pct:26.5,y_pct:78.6,en:'When the outward action pauses',es:'Cuando se detiene la acción',
      detail:{en:'Below, the hand rests. The person can attend to what is happening within, without trying to produce an effect outside.',es:'Abajo, la mano descansa. La persona puede atender a lo que sucede dentro de sí sin buscar un efecto afuera.'}}
  ],
  en:{title:'What remains when the outward action pauses?',alt:'In the upper scene a gold path runs from a person’s chest through a hand to ripples in water. Below, the same person rests; the only glow is at the chest.',note:'The pebble is a visual example. The teacher calls that inward stopping place a sanctuary of the heart.'},
  es:{title:'¿Qué queda cuando hacemos una pausa?',alt:'Arriba, un trazo dorado une el pecho de una persona con su mano y las ondas en el agua. Abajo, la misma persona está quieta; la luz queda en el pecho.',note:'La piedra es un ejemplo visual. El maestro llama santuario del corazón a ese lugar interior de pausa.'}
};
const r040HeartCues=new Map([['EMU-L26-R040-B11',[[580.94,'intention'],[601.08,'effect'],[618.30,'pause']]]]);

// T17 opening: reuse the exact A09 §6 art, with captions for the examples spoken here.
const t17OpeningCanonical=geminiCourseDiagrams['A09-S06-D01'];
const t17OpeningDetails={
  hunger_signal:{en:'Hunger signals a real need. It does not decide what to eat.',es:'El hambre señala una necesidad real. No decide qué comer.'},
  junction:{en:'Wanting to eat does not make shrimp an option.',es:'Tener hambre no convierte el camarón en una opción.'},
  directed_response:{en:'Fruit is one way to respond to hunger within what is permitted.',es:'La fruta es una forma de responder al hambre dentro de lo permitido.'}
};
const t17OpeningVisual={...t17OpeningCanonical,id:'T17-OPENING-INSTINCT',labels:t17OpeningCanonical.labels.map(label=>({...label,detail:t17OpeningDetails[label.id]}))};
const t17OpeningCues=new Map([['T17-B01',[[0.30,'hunger_signal'],[7.62,'junction'],[15.14,'directed_response']]]]);

// T38 B10 distinguishes what nature does from what a person ought to do.
const t38LawCanonical=geminiCourseDiagrams['A19-S05-D01'];
const t38LawCopy={
  physical_law:{en:'Natural law',es:'Ley natural',detail:{en:'Gravity pulls downward without anyone having to choose.',es:'La gravedad atrae hacia abajo sin que tengamos que elegir.'}},
  concealment_space:{en:'Room to choose',es:'Espacio para elegir',detail:{en:'The next scene takes up why there is room for free choice.',es:'La escena siguiente explica por qué hay espacio para elegir.'}},
  moral_agent:{en:'Moral obligation',es:'Deber moral',detail:{en:'A moral rule tells us how we ought to act.',es:'Una norma moral indica cómo deberíamos actuar.'}},
  real_paths:{en:'Different choices',es:'Distintas elecciones',detail:{en:'The rule does not automatically determine what we do.',es:'La norma no determina automáticamente lo que hacemos.'}}
};
const t38LawVisual={...t38LawCanonical,id:'T38-NATURAL-LAW-AND-CHOICE',labels:t38LawCanonical.labels.map(label=>({...label,...t38LawCopy[label.id]}))};
const t38LawCues=new Map([['T38-B10',[[278.86,'physical_law'],[295.10,'moral_agent'],[301.70,'real_paths']]]]);

const groupsBySource = new Map([
  ['T38',[{canonical:'A19-S05-D01',visual:t38LawVisual,cues:t38LawCues}]],
  ['T17',[{canonical:'A09-S06-D01',visual:t17OpeningVisual,cues:t17OpeningCues}]],
  ['EMU-L26-R058',[{canonical:'A05-S03-D01',visual:r058PoleVisual,cues:r058PoleCues}]],
  ['EMU-L26-R057',[{canonical:'A19-S07-D01',visual:r057TravelVisual,cues:r057TravelCues}]],
  ['EMU-L26-R055',[{canonical:'A03-S07-D01',visual:r055RooftopVisual,cues:r055RooftopCues}]],
  ['EMU-L26-R053',[{canonical:'A01-S05-D01',visual:r053TheaterVisual,cues:r053TheaterCues}]],
  ['EMU-L26-R052',[{canonical:'A12-S06-D01',visual:r052DreamVisual,cues:r052DreamCues}]],
  ['EMU-L26-R051',[{canonical:'A12-S01-D01',visual:r051StraitVisual,cues:r051StraitCues}]],
  ['EMU-L26-R050',[{canonical:'A17-S02-D01',visual:r050PhoneVisual,cues:r050PhoneCues}]],
  ['EMU-L26-R044',[{canonical:'A07-S07-D01', visual:r044ComparingVisual, cues:r044ComparingCues}]],
  ['EMU-L26-R049',[{canonical:'A03-S04-D01', visual:r049MeasureVisual, cues:r049MeasureCues}]],
  ['EMU-L26-R040',[{canonical:'A14-S04-D01', visual:r040SanctuaryVisual, cues:r040SanctuaryCues},
    {canonical:'A14-S03-D01', visual:r040ArkVisual, cues:r040ArkCues},
    {canonical:'A14-S03-D01', visual:r040BowingVisual, cues:r040BowingCues},
    {canonical:'A14-S03-D01', visual:r040TzviVisual, cues:r040TzviCues},
    {canonical:'A14-S05-D01', visual:r040HeartVisual, cues:r040HeartCues}]],
  ['T39',[
    {canonical:'A17-S07-D01', visual:t39MelechVisual, cues:t39MelechCues},
    {canonical:'A17-S01-D01', visual:t39NoticingVisual, cues:t39NoticingCues},
  ]],
  ['T25',t25Groups],
  ['T27',[
    {canonical:'A07-S08-D01', visual:t27CupVisual, cues:t27CupCues},
    {canonical:'A07-S08-D01', visual:t27MarksVisual, cues:t27MarksCues},
  ]],
]);
const groupForBeat = (source,beat) => groupsBySource.get(source)?.find(group => group.cues.has(beat));

// A source occurrence may use a tighter diagram without changing the lesson artwork.
export function recordingImportedVisual(canonical, source, beat) {
  const group = groupForBeat(source,beat);
  return group && canonical?.id === group.canonical ? group.visual : null;
}

// This pilot is opt-in by exact source, beat and visual; no legacy highlights are restored.
export function importedRecordingCues(visual, source, beat, start, end) {
  const stagePilot=t28StageCues(visual,source,beat,start,end);
  if(stagePilot.length)return stagePilot;
  const verified=verifiedSourceCues(visual,source,beat,start,end);
  if(verified.length)return verified;
  const group = groupForBeat(source,beat);
  if (!group || visual?.variant !== 'imported' || visual.id !== group.visual.id) return [];
  return group.cues.get(beat).flatMap(([at, labelId]) => {
    const highlight = visual.labels.findIndex(label => label.id === labelId);
    return highlight >= 0 && at >= start && at < end
      ? [{ at: at - start, highlight, view: 'diagram' }] : [];
  });
}
