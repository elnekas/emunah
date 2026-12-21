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
  return additions.length?[...refined,...additions].sort((a,b)=>a.start-b.start):refined;
}
