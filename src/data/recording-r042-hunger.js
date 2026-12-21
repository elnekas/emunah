import {frontierVisual} from './recording-37-choice-visual.js';
import {geminiCourseDiagrams} from './gemini-course-assets.js';

const source='EMU-L26-R042';
const heading='El hambre no decide qué comer';
const range={start:2169.77,end:2198.26};
const canonical=geminiCourseDiagrams['A09-S06-D01'];
const details={
  hunger_signal:{en:'A craving points to a real need: food.',es:'El antojo señala una necesidad real: comer.'},
  junction:{en:'Wanting something tasty does not mean it must be this particular food.',es:'Querer algo sabroso no significa que tenga que ser esa comida.'},
  directed_response:{en:'You can meet the same need with a different choice.',es:'Puedes atender la misma necesidad con otra elección.'}
};
const visual={...canonical,id:'R042-HUNGER-CHOICE',labels:canonical.labels.map(label=>({...label,detail:details[label.id]}))};
const cuePoints=[[2171.97,'hunger_signal'],[2174.15,'junction'],[2178.91,'directed_response']];

const angelsRange={start:351.35,end:457.39};
const angelsHeading='La objeción de los ángeles y la misericordia';
const angelsCanonical=geminiCourseDiagrams['A15-APP-CATALOG-48-V07-D01'];
const angelsDetails={
  our_work:{en:'A person is created with the possibility of growing through their own choices.',es:'La persona puede crecer mediante sus propias decisiones.'},
  can_fail:{en:'The angels object: the same freedom can take a person farther from Hashem.',es:'Los ángeles objetan: esa misma libertad puede alejarnos de Hashem.'},
  mercy_possible:{en:'In the class’s retelling, Hashem points to a love and mercy the angels do not understand.',es:'Hashem responde que no comprenden Su amor ni Su misericordia.'}
};
const angelsVisual={...angelsCanonical,id:'R042-ANGELS-MERCY',labels:angelsCanonical.labels.map(label=>({...label,detail:angelsDetails[label.id]}))};
const angelsCues=[[366.43,'our_work'],[399.06,'can_fail'],[442.57,'mercy_possible']];
const makeCues=(timings,art,start)=>timings.map(([at,id])=>({at:at-start,highlight:art.labels.findIndex(label=>label.id===id),view:'diagram'}));

const tzedakahRange={start:569.20,end:642.40};
const tzedakahHeading='Dar en secreto y dar a conocer un regalo';
const givingCanonical=geminiCourseDiagrams['A08-APP-NATIVE-35-V14-D01'];
const givingWording={
  anonymous_dignity:{en:'Giving without revealing identities can protect the dignity of the person receiving help.',es:'Dar sin revelar identidades puede proteger la dignidad de quien recibe ayuda.'},
  known_care:{en:'With a personal gift, what changes if the recipient knows who gave it?',es:'En un regalo personal, ¿qué cambia si se sabe quién lo dio?'}
};
const givingVisual={...givingCanonical,id:'R042-GIVING-DIGNITY',labels:givingCanonical.labels.map(label=>({...label,
  ...(label.id==='known_care'?{en:'When the giver is known',es:'Cuando se sabe quién dio el regalo'}:{}),detail:givingWording[label.id]}))};
const givingCues=[[569.20,'anonymous_dignity'],[603.34,'known_care']];

const dinnerRange={start:895.92,end:961.02};
const dinnerHeading='Recibir sin tener que aparentar';
const dinnerVisual={
  id:'R042-RECEIVING-WITHOUT-PRETENDING',variant:'imported',url:'/visuals/source-watch/R042-RECEIVING-WITHOUT-PRETENDING.svg',
  order:['screen','known','bowl'],
  es:{title:dinnerHeading,alt:'Una pantalla separa a dos personas. Al otro lado, un padre le sirve la cena a su hijo sin nada que ocultar.'},
  en:{title:'Receiving without needing to pretend',alt:'A screen separates two people. On the other side, a parent serves their child dinner with nothing to hide.'},
  labels:[
    {id:'screen',x_pct:30,y_pct:48,es:'Tener algo que ocultar',en:'Something to hide',detail:{es:'Frente a un desconocido, admitir que necesitamos ayuda puede darnos vergüenza.',en:'With a stranger, admitting that we need help can feel embarrassing.'}},
    {id:'known',x_pct:73,y_pct:31,es:'Ser conocido de verdad',en:'Being truly known',detail:{es:'Cuando alguien te conoce y te da por amor, no tienes que aparentar que lo mereces.',en:'When someone knows you and gives out of love, you don’t have to pretend you earned it.'}},
    {id:'bowl',x_pct:74,y_pct:54,es:'La cena sigue en la mesa',en:'Dinner is still on the table',detail:{es:'El padre le sirve la cena a su hijo aunque no haya hecho nada para ganársela.',en:'The parent serves the child dinner even when the child hasn’t done anything to earn it.'}}
  ]
};
const dinnerCues=[[895.92,'screen'],[919.35,'known'],[927.91,'bowl']];
const workRange={start:1089.48,end:1194.74};
const workHeading="El esfuerzo y el amor que no se pierde";
const workVisual={
  "id": "R042-WORK-AND-MERCY",
  "variant": "imported",
  "url": "/visuals/source-watch/R042-WORK-AND-MERCY.svg",
  "order": [
    "laid_stone",
    "opening",
    "foundation"
  ],
  "es": {
    "title": "El esfuerzo y el amor que no se pierde",
    "alt": "Una persona coloca una piedra en un camino. Una abertura deja ver una veta dorada que continúa por debajo."
  },
  "en": {
    "title": "The work we choose and the love that remains",
    "alt": "A person places a stone on a path. An opening reveals a gold seam running continuously underneath."
  },
  "labels": [
    {
      "id": "laid_stone",
      "x_pct": 40,
      "y_pct": 32,
      "es": "El crecimiento que elegimos",
      "en": "The growth we choose",
      "detail": {
        "es": "Crecer por medio de nuestro propio esfuerzo sigue siendo el ideal. Nadie puede elegir por nosotros.",
        "en": "Growing through our own effort remains the ideal. Nobody else can make that choice for us."
      }
    },
    {
      "id": "opening",
      "x_pct": 53,
      "y_pct": 55,
      "es": "¿Y cuando no llegamos?",
      "en": "What if we fall short?",
      "detail": {
        "es": "No alcanzar el ideal no significa que el vínculo se haya perdido.",
        "en": "Falling short of the ideal does not mean the bond is gone."
      }
    },
    {
      "id": "foundation",
      "x_pct": 65,
      "y_pct": 68,
      "es": "Un amor que ya estaba allí",
      "en": "A love that was already there",
      "detail": {
        "es": "La misericordia revela un vínculo que ya existía, incluso cuando no podemos decir que lo ganamos.",
        "en": "Mercy reveals a bond that was already there, even when we cannot say we earned it."
      }
    }
  ]
};
const workCues=[[1093.7,"laid_stone"],[1118.14,"opening"],[1130.94,"foundation"],[1153.18,"laid_stone"],[1165.41,"foundation"]];
const examRange={start:1258.64,end:1315.09};
const examHeading="La misma nota, una experiencia distinta";
const examVisual={
  "id": "R042-SAME-GRADE-DIFFERENT-WORK",
  "variant": "imported",
  "url": "/visuals/source-watch/R042-SAME-GRADE-DIFFERENT-WORK.svg",
  "order": [
    "copied",
    "earned",
    "care",
    "difference"
  ],
  "es": {
    "title": "La misma nota, una experiencia distinta",
    "alt": "Dos exámenes muestran un diez. Uno tiene un papel copiado debajo; el otro descansa sobre hojas de práctica. El cariño del padre alcanza a los dos."
  },
  "en": {
    "title": "The same grade, a different experience",
    "alt": "Two exams show a ten. One lies on a copied slip and the other on practice pages. The father cares for both children."
  },
  "labels": [
    {
      "id": "copied",
      "x_pct": 26,
      "y_pct": 52,
      "es": "El diez copiado",
      "en": "The ten obtained by cheating",
      "detail": {
        "es": "Uno de los hermanos obtuvo un diez copiando. La nota no dice cómo llegó a ella.",
        "en": "One brother got a ten by cheating. The grade does not tell you how he got there."
      }
    },
    {
      "id": "earned",
      "x_pct": 73,
      "y_pct": 52,
      "es": "El diez ganado con esfuerzo",
      "en": "The ten earned through effort",
      "detail": {
        "es": "El otro obtuvo la misma nota mediante su propio esfuerzo. Pasó por un proceso distinto.",
        "en": "The other got the same grade through his own effort. He went through a different process."
      }
    },
    {
      "id": "care",
      "x_pct": 50,
      "y_pct": 14,
      "es": "El cariño no desaparece",
      "en": "Care does not disappear",
      "detail": {
        "es": "El padre sabe lo que pasó y aun así puede darle algo al hijo que copió, porque lo quiere.",
        "en": "The father knows what happened and can still give something to the child who cheated, because he loves him."
      }
    },
    {
      "id": "difference",
      "x_pct": 50,
      "y_pct": 77,
      "es": "El regalo no sustituye lo vivido",
      "en": "The gift does not replace the experience",
      "detail": {
        "es": "Incluso si el regalo fuera igual, eso no haría iguales las dos experiencias.",
        "en": "Even if the gift were the same, it would not make the two experiences the same."
      }
    }
  ]
};
const examCues=[[1264.48,"copied"],[1267.46,"earned"],[1282.17,"care"],[1288.79,"difference"],[1306.55,"earned"]];
const horseRange={start:1580.30,end:1600.56};
const horseHeading='El caballo que recibe cuidado';
const horseCanonical=geminiCourseDiagrams['A09-S07-D01'];
const horseDetails={
  rider_route:{es:'El jinete se ocupa de que el caballo coma y tenga las pezuñas cuidadas. Guiar no es solo imponer límites.',en:'The rider feeds the horse and looks after its hooves. Guidance is more than imposing limits.'},
  horse_power:{es:'El maestro usa la respuesta del caballo al cuidado para mostrar por qué el cuerpo no tiene por qué ser un enemigo.',en:'The teacher uses the horse’s response to care to show why the body need not be an enemy.'}
};
const horseVisual={...horseCanonical,id:'R042-HORSE-CARE',order:['rider_route','horse_power'],labels:horseCanonical.labels.filter(x=>horseDetails[x.id]).map(x=>({...x,detail:horseDetails[x.id]}))};
const horseCues=[[1583.10,'rider_route'],[1596.44,'horse_power']];
const planningRange={start:1499.13,end:1550.39};
const planningHeading='Prever el hambre sin dejar que decida';
const planningDetails={
 hunger_signal:{es:'El antojo de comer apunta a una necesidad real de alimento.',en:'The urge to eat points to a real need for nourishment.'},
 junction:{es:'La señal de hambre no dice qué comida elegir ni si es kosher.',en:'The hunger signal does not tell you which food to choose or whether it is kosher.'},
 directed_response:{es:'Puedes prever esa necesidad y preparar una manera de comer de acuerdo con tus compromisos.',en:'You can plan for the need and prepare a way to eat that fits your commitments.'}
};
const planningVisual={...canonical,id:'R042-HUNGER-PLANNING',labels:canonical.labels.map(x=>({...x,detail:planningDetails[x.id]}))};
const planningCues=[[1505.85,'hunger_signal'],[1518.21,'junction'],[1534.55,'directed_response']];
const careRange={start:1699.75,end:1769.65};
const careHeading='El cuidado va formando confianza';
const careVisual={
  id:'R042-CARE-BUILDS-TRUST',variant:'imported',url:'/visuals/source-watch/R042-CARE-BUILDS-TRUST.svg',
  order:['plan','prepare','responsibility','trust','unmet'],
  es:{title:careHeading,alt:'Desde una bolsa salen dos caminos: con comida preparada se llega al escritorio; sin ella, el hambre interrumpe el camino.'},
  en:{title:'Care builds trust',alt:'Two paths branch from a bag. With lunch ready, the path reaches a desk; on the other path, hunger interrupts the way.'},
  labels:[
    {id:'plan',x_pct:18,y_pct:20,es:'Prever la necesidad',en:'Plan for the need',detail:{es:'Si vas a pasar el día fuera, cuenta con que tu cuerpo va a tener hambre.',en:'If you’ll be out all day, expect that your body will need food.'}},
    {id:'prepare',x_pct:45,y_pct:32,es:'Preparar con tiempo',en:'Prepare in advance',detail:{es:'Llevar un sándwich preparado te da una opción cuando llegue el hambre.',en:'Packing a sandwich gives you an option when hunger arrives.'}},
    {id:'responsibility',x_pct:18,y_pct:53,es:'Hacerse cargo',en:'Take responsibility',detail:{es:'La neshamá tiene que tomar en serio las necesidades del cuerpo.',en:'The neshama has to take the body’s needs seriously.'}},
    {id:'trust',x_pct:84,y_pct:29,es:'El cuerpo puede confiar',en:'The body can trust',detail:{es:'Con ese cuidado, el cuerpo puede bajar la guardia y cooperar.',en:'With that care, the body can lower its guard and cooperate.'}},
    {id:'unmet',x_pct:60,y_pct:77,es:'El hambre interrumpe',en:'Hunger interrupts',detail:{es:'Sin atender esa necesidad, cuesta poner atención y cooperar.',en:'When that need goes unmet, it can be harder to pay attention and cooperate.'}}
  ]
};
const careCues=[[1699.75,'plan'],[1708.89,'prepare'],[1723.59,'responsibility'],[1736.31,'trust'],[1746.79,'unmet']];
export function refineR042Hunger(sourceKey,rows){
  if(sourceKey!==source) return rows;
  const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
  const previous={type:'topic',lesson:'A09',language:'es',heading:'Escuchar el cuerpo sin darle el mando',start:2130.02,end:2188.48};
  const matches=(row,rule)=>Object.entries(rule).every(([k,v])=>row[k]===v);
  const topic=rows.find(row=>matches(row,previous));
  const conflict=rows.some(row=>row!==topic && row.start<range.end && row.end>range.start);
  const refined=rows.flatMap(row=>{
    // The previous timeline stopped partway through a different topic and mislabeled it.
    // The 326–351 lead-in remains without a timed illustration.
    if(matches(row,stale)){
      if(rows.some(other=>other!==row && other.start<angelsRange.end && other.end>angelsRange.start)) return [];
      return [{...row,...angelsRange,key:'A15',lesson:'A15',id:'R042-ANGELS-35135',type:'mapped',isFilm:true,heading:angelsHeading,
        scene:{heading:angelsHeading,explanatory:angelsVisual,clip:{duration_seconds:angelsRange.end-angelsRange.start},
          cues:makeCues(angelsCues,angelsVisual,angelsRange.start)}}];
    }
    if(row!==topic || conflict) return [row];
    return [
      {...row,end:range.start,scene:{...row.scene,clip:{duration_seconds:range.start-row.start}}},
      {...row,...range,id:'R042-HUNGER-216977',ordinal:6,type:'mapped',isFilm:true,heading,
        scene:{heading,explanatory:visual,clip:{duration_seconds:range.end-range.start},cues:makeCues(cuePoints,visual,range.start)}}
    ];
  });
  // Exact source intervals always win; never overlay another editor's timing.
  if(!rows.some(row=>matches(row,stale))) return refined;
  const additions=[];
  if(!refined.some(row=>row.start<tzedakahRange.end && row.end>tzedakahRange.start)) additions.push({
    ...tzedakahRange,source,key:'A08',lesson:'A08',language:'es',id:'R042-GIVING-56920',
    type:'mapped',isFilm:true,heading:tzedakahHeading,scene:{heading:tzedakahHeading,explanatory:givingVisual,
      clip:{duration_seconds:tzedakahRange.end-tzedakahRange.start},cues:makeCues(givingCues,givingVisual,tzedakahRange.start)}
  });
  if(!refined.some(row=>row.start<dinnerRange.end && row.end>dinnerRange.start)) additions.push({
    ...dinnerRange,source,key:'A15',lesson:'A15',language:'es',id:'R042-DINNER-89592',
    type:'mapped',isFilm:true,heading:dinnerHeading,scene:{heading:dinnerHeading,explanatory:dinnerVisual,
      clip:{duration_seconds:dinnerRange.end-dinnerRange.start},cues:makeCues(dinnerCues,dinnerVisual,dinnerRange.start)}
  });
  // Related A15 application, not an exact excerpt or an oral citation.
  if(!refined.some(row=>row.start<workRange.end && row.end>workRange.start)) additions.push({
    ...workRange,source,key:'A15',lesson:'A15',language:'es',id:'R042-WORK-108948',
    type:'mapped',isFilm:true,heading:workHeading,scene:{heading:workHeading,explanatory:workVisual,
      clip:{duration_seconds:workRange.end-workRange.start},cues:makeCues(workCues,workVisual,workRange.start)}
  });
  // A08 §7 related application; the example is not the canonical lesson's recording.
  if(!refined.some(row=>row.start<examRange.end && row.end>examRange.start)) additions.push({
    ...examRange,source,key:'A08',lesson:'A08',language:'es',id:'R042-EXAM-125864',
    type:'mapped',isFilm:true,heading:examHeading,scene:{heading:examHeading,explanatory:examVisual,
      clip:{duration_seconds:examRange.end-examRange.start},cues:makeCues(examCues,examVisual,examRange.start)}
  });
  // Exact teaching motif, not a cut lesson excerpt. The next question stays outside the figure.
  if(!refined.some(row=>row.start<horseRange.end && row.end>horseRange.start)) additions.push({
    ...horseRange,source,key:'A09',lesson:'A09',language:'es',id:'R042-HORSE-158030',ordinal:7,
    type:'mapped',isFilm:true,heading:horseHeading,scene:{heading:horseHeading,explanatory:horseVisual,
      clip:{duration_seconds:horseRange.end-horseRange.start},cues:makeCues(horseCues,horseVisual,horseRange.start)}
  });
  // Earlier distinct A09 §6 appearance. Do not copy cues from the late reprise.
  if(!refined.some(row=>row.start<planningRange.end && row.end>planningRange.start)) additions.push({
    ...planningRange,source,key:'A09',lesson:'A09',language:'es',id:'R042-PLANNING-149913',ordinal:6,
    type:'mapped',isFilm:true,heading:planningHeading,scene:{heading:planningHeading,explanatory:planningVisual,
      clip:{duration_seconds:planningRange.end-planningRange.start},cues:makeCues(planningCues,planningVisual,planningRange.start)}
  });
  // Lesson 16 application after §5, not a cut lesson excerpt or oral attribution.
  const start=1429.50,end=1470.67;
  const title='Dónde está la lucha de cada persona';
  const frontier={...frontierVisual,id:'R042-CHOICE-FRONTIER',
    es:{...frontierVisual.es,title,note:'La franja dorada marca la decisión que sí está en juego para esa persona.'},
    en:{...frontierVisual.en,title:'Where each person’s struggle lies',note:'The gold band marks the choice that is actually at stake for that person.'}};
  if(!refined.some(row=>row.start<end && row.end>start)) additions.push({
    start,end,source,key:'A16',lesson:'A16',language:'es',id:'R042-FRONTIER-142950',
    type:'mapped',isFilm:true,heading:title,scene:{heading:title,explanatory:frontier,
      clip:{duration_seconds:end-start},cues:makeCues([[1434.38,'active'],[1436.18,'settled'],[1438.88,'ahead'],[1448.22,'active']],frontier,start)}
  });
  // A distinct example of trust in A09 §7; not a cut lesson clip.
  if(!refined.some(row=>row.start<careRange.end && row.end>careRange.start)) additions.push({
    ...careRange,source,key:'A09',lesson:'A09',language:'es',id:'R042-CARE-169975',ordinal:7,
    type:'mapped',isFilm:true,heading:careHeading,scene:{heading:careHeading,explanatory:careVisual,
      clip:{duration_seconds:careRange.end-careRange.start},cues:makeCues(careCues,careVisual,careRange.start)}
  });
  return additions.length?[...refined,...additions].sort((a,b)=>a.start-b.start):refined;
}
