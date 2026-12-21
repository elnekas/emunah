import {geminiCourseDiagrams} from './gemini-course-assets.js';

const source='EMU-L26-R045';
const lang='es';
const comparisons=[
  {
    old:[231.96,281.96,'Escuchar la necesidad bajo el impulso'],
    timing:[227.37,282.37],key:'A17',ordinal:8,heading:'La necesidad es real; el primer atajo no siempre sirve',
    id:'R045-NEED-AND-SHORTCUT',file:'A16-APP-R43-C02-D01',
    labels:{
      actual_need:{en:'The impulse comes from a real need, even when its demand is not helpful.',es:'El impulso nace de una necesidad real, aunque su exigencia no siempre ayude.'},
      supposed_route:{en:'The body may reach for the first, easiest or most familiar answer.',es:'El cuerpo puede pedir la primera solución, la más fácil o la más conocida.'}
    },
    cues:[[233.89,'actual_need'],[253.53,'supposed_route']]
  },
  {
    old:[479.22,533.88,'El primer filtro: ¿es real?'],
    timing:[484.54,517.68],key:'A16',ordinal:6,heading:'Antes de elegir: ¿la opción es real?',
    id:'R045-REALITY-CHECK',file:'A16-S06-D01',
    labels:{
      evidence_lens:{en:'Before choosing an action, ask whether that option actually exists.',es:'Antes de elegir qué hacer, pregunta si esa opción existe de verdad.'},
      fantasy:{en:'An imagined possibility can feel real without being real.',es:'Una posibilidad imaginada puede sentirse real sin serlo.'}
    },
    cues:[[500.50,'evidence_lens'],[511.54,'fantasy']]
  }
];
const matches=(row,[a,b,heading])=>row.type==='topic' && row.lesson==='A17' && row.language===lang && row.start===a && row.end===b && row.heading===heading;
const wronglyNamed=[927,983.18,'Opciones imaginadas y opciones reales'];
const personalFit={
  "start": 912.47,
  "end": 992.49,
  "lesson": "A16",
  "key": "A16",
  "ordinal": 7,
  "heading": "Que sea posible no significa que sea para ti",
  "id": "R045-FIT-FILTER",
  "isFilm": true,
  "type": "mapped",
  "scene": {
    "heading": "Que sea posible no significa que sea para ti",
    "explanatory": {
      "id": "R045-FIT-FILTER",
      "variant": "imported",
      "url": "/visuals/source-watch/R045-FIT-FILTER.svg",
      "order": [
        "available",
        "personal_fit",
        "pressure"
      ],
      "labels": [
        {
          "id": "available",
          "x_pct": 41,
          "y_pct": 36,
          "en": "Three real options",
          "es": "Tres opciones reales",
          "detail": {
            "en": "Music, football and law are all genuinely open to the person in the example.",
            "es": "Música, fútbol y derecho sí están al alcance de la persona del ejemplo."
          }
        },
        {
          "id": "personal_fit",
          "x_pct": 70,
          "y_pct": 34,
          "en": "Does this suit me?",
          "es": "¿Esto me hace bien?",
          "detail": {
            "en": "Having access to a path is not the same as knowing it will be good for you.",
            "es": "Que puedas tomar un camino no significa que te vaya a hacer bien."
          }
        },
        {
          "id": "pressure",
          "x_pct": 76,
          "y_pct": 53,
          "en": "Team pressure",
          "es": "Presión del equipo",
          "detail": {
            "en": "Even a gifted player might decide that the social pressure on a team is not right for them.",
            "es": "Incluso alguien con talento puede considerar que la presión social de un equipo no le conviene."
          }
        }
      ],
      "es": {
        "title": "Que sea posible no significa que sea para ti",
        "alt": "Música, fútbol y derecho atraviesan el mismo umbral. Una lupa sobre la ruta del fútbol muestra la presión en el estadio."
      },
      "en": {
        "title": "A real option may still be a poor fit",
        "alt": "Music, football and law all pass through one doorway. A lens on the football route shows pressure in the stadium."
      }
    },
    "clip": {
      "duration_seconds": 80.02
    },
    "cues": [
      {
        "at": 0.0,
        "highlight": 0,
        "view": "diagram"
      },
      {
        "at": 35.98,
        "highlight": 1,
        "view": "diagram"
      },
      {
        "at": 59.06,
        "highlight": 2,
        "view": "diagram"
      }
    ]
  }
};

const oldChecks=[1373.34,1431.36,'El segundo filtro: ¿es bueno?'];
const checks={
  "start": 1378.5,
  "end": 1514.01,
  "lesson": "A16",
  "key": "A16",
  "ordinal": 7,
  "language": "es",
  "heading": "Tres preguntas antes de elegir",
  "id": "R045-CHECKS-IN-ORDER",
  "isFilm": true,
  "type": "mapped",
  "scene": {
    "heading": "Tres preguntas antes de elegir",
    "explanatory": {
      "id": "R045-CHECKS-IN-ORDER",
      "variant": "imported",
      "url": "/visuals/source-watch/R045-CHECKS-IN-ORDER.svg",
      "order": [
        "reality",
        "fit",
        "practical"
      ],
      "labels": [
        {
          "id": "reality",
          "x_pct": 23,
          "y_pct": 40,
          "es": "¿Es real?",
          "en": "Is it real?",
          "detail": {
            "es": "Distingue lo que sabes de aquello que todavía estás suponiendo.",
            "en": "Separate what you know from what you are still assuming."
          }
        },
        {
          "id": "fit",
          "x_pct": 49,
          "y_pct": 40,
          "es": "¿Me hace bien?",
          "en": "Is it right for me?",
          "detail": {
            "es": "Entre las opciones reales, distingue cuál encaja contigo y con tus valores.",
            "en": "Among the real options, ask which one fits you and your values."
          }
        },
        {
          "id": "practical",
          "x_pct": 76,
          "y_pct": 41,
          "es": "¿Puede funcionar?",
          "en": "Can it work in practice?",
          "detail": {
            "es": "Aunque la opción exista y encaje contigo, revisa si tienes los medios para llevarla a cabo.",
            "en": "Even if the option exists and suits you, check whether you have the means to carry it out."
          }
        }
      ],
      "en": {
        "title": "Three questions before choosing",
        "alt": "One path passes through a lens, a compass and a bridge. A dotted shortcut skips the first questions and loops back."
      },
      "es": {
        "title": "Tres preguntas antes de elegir",
        "alt": "Un solo camino pasa por una lente, una brújula y un puente. Un atajo punteado evita las primeras preguntas y vuelve sobre sí mismo."
      }
    },
    "clip": {
      "duration_seconds": 135.51
    },
    "cues": [
      {
        "at": 1.38,
        "highlight": 0,
        "view": "diagram"
      },
      {
        "at": 4.24,
        "highlight": 1,
        "view": "diagram"
      },
      {
        "at": 43.45,
        "highlight": 2,
        "view": "diagram"
      }
    ]
  }
};
const warning={
  "start": 1561.46,
  "end": 1595.14,
  "lesson": "A16",
  "key": "A16",
  "ordinal": 7,
  "language": "es",
  "heading": "Por qué importa el orden",
  "id": "R045-CHECKS-SHORTCUT",
  "isFilm": true,
  "type": "mapped",
  "scene": {
    "heading": "Por qué importa el orden",
    "explanatory": {
      "id": "R045-CHECKS-SHORTCUT",
      "variant": "imported",
      "url": "/visuals/source-watch/R045-CHECKS-IN-ORDER.svg",
      "order": [
        "shortcut"
      ],
      "labels": [
        {
          "id": "shortcut",
          "x_pct": 52,
          "y_pct": 78,
          "es": "El atajo de la comodidad",
          "en": "The convenience shortcut",
          "detail": {
            "es": "Si empiezas por lo más fácil, puedes quedarte con lo de siempre sin haber planteado las primeras dos preguntas.",
            "en": "Starting with what is easiest can leave you doing the same thing without asking the first two questions."
          }
        }
      ],
      "en": {
        "title": "Why the order matters",
        "alt": "One path passes through a lens, a compass and a bridge. A dotted shortcut skips the first questions and loops back."
      },
      "es": {
        "title": "Por qué importa el orden",
        "alt": "Un solo camino pasa por una lente, una brújula y un puente. Un atajo punteado evita las primeras preguntas y vuelve sobre sí mismo."
      }
    },
    "clip": {
      "duration_seconds": 33.68
    },
    "cues": [
      {
        "at": 2.96,
        "highlight": 0,
        "view": "diagram"
      }
    ]
  }
};

const wronglyNamedIdeal=[2569.64,2627.46,'Cuando el deseo ya eligió'];
const evidenceFollowups=[
  {
    id:'R045-EVIDENCE-AND-CONJECTURE',start:668.62,end:727.01,
    title:{en:'What you know and what you’re assuming',es:'Lo que sabes y lo que estás suponiendo'},
    alt:{en:'An evidence lens distinguishes clues from assumptions.',es:'Una lente de evidencia distingue las señales de las suposiciones.'},
    lens:{en:'What do you know?',es:'¿Qué sabes?',detail:{en:'Before deciding what to do, check what you actually know and whether your premise is real.',es:'Antes de decidir qué hacer, comprueba qué sabes y si tu punto de partida es real.'}},
    fantasy:{en:'What are you assuming?',es:'¿Qué estás suponiendo?',detail:{en:'You can take a clue seriously without treating your interpretation as certain.',es:'Puedes tomar en serio una señal sin dar por cierta tu interpretación.'}},
    cues:[[668.62,0],[675.66,1],[715.57,0]]
  },
  {
    id:'R045-REAL-AND-IMAGINED-OPTIONS',start:2573.43,end:2619.31,
    title:{en:'A real person versus an imagined ideal',es:'Una persona real frente a un ideal imaginado'},
    alt:{en:'A lens separates a real option from one that exists only in the imagination.',es:'Una lente distingue una opción real de otra que solo existe en la imaginación.'},
    lens:{en:'An actual option',es:'Una opción real',detail:{en:'The person in front of you is an actual option; the imagined alternative isn’t right now.',es:'La persona que tienes delante es una opción real; la alternativa imaginada no lo es por ahora.'}},
    fantasy:{en:'An imagined ideal',es:'Un ideal imaginado',detail:{en:'An ideal can feel like a second option even when it only exists in the imagination.',es:'Un ideal puede sentirse como una segunda opción aunque solo exista en la imaginación.'}},
    cues:[[2576.47,1],[2613.21,0]]
  },
];
function evidenceRow(config) {
  const {id,start,end,title,alt,lens,fantasy,cues}=config;
  const art=geminiCourseDiagrams['A16-S06-D01'];
  const order=['evidence_lens','fantasy'];
  const labels=order.map((id,i)=>({...art.labels.find(l=>l.id===id),...(i?fantasy:lens)}));
  return {id,start,end,key:'A16',lesson:'A16',ordinal:6,heading:title.es,language:lang,isFilm:true,type:'mapped',
    scene:{heading:title.es,explanatory:{...art,id,order,labels,en:{title:title.en,alt:alt.en},es:{title:title.es,alt:alt.es}},
      cues:cues.map(([at,highlight])=>({at:Math.round((at-start)*100)/100,highlight,view:'diagram'})),clip:{duration_seconds:end-start}}};
}

export function refineR045Reality(sourceKey,rows){
  if(sourceKey!==source) return rows;
  const replaced=rows.flatMap(row=>{
    if(matches(row,wronglyNamedIdeal)){
      const evidence=evidenceFollowups[1];
      return rows.some(other=>other!==row && other.start<evidence.end && other.end>evidence.start) ? [] : [evidenceRow(evidence)];
    }
    if(matches(row,oldChecks)){
      const blocked=rows.some(other=>other!==row && other.start<checks.end && other.end>checks.start);
      return blocked ? [row] : [{...row,...checks}];
    }
    // He distinguishes real possibilities from personal fit, not illusion from reality.
    if(matches(row,wronglyNamed)){
      const blocked=rows.some(other=>other!==row && other.start<personalFit.end && other.end>personalFit.start);
      return blocked ? [] : [{...row,...personalFit}];
    }
    const config=comparisons.find(c=>matches(row,c.old));
    if(!config) return [row];
    const [start,end]=config.timing;
    if(rows.some(other=>other!==row && other.start<end && other.end>start)) return [row];
    const art=geminiCourseDiagrams[config.file];
    // The shared illustration remains intact; only concepts addressed here get controls.
    const labels=art.labels.filter(label=>config.labels[label.id]).map(label=>({...label,detail:config.labels[label.id]}));
    const order=art.order.filter(id=>config.labels[id]);
    const cues=config.cues.map(([at,id])=>({at:at-start,highlight:labels.findIndex(label=>label.id===id),view:'diagram'}));
    return [{...row,start,end,lesson:config.key,key:config.key,ordinal:config.ordinal,heading:config.heading,id:config.id,type:'mapped',isFilm:true,
      scene:{heading:config.heading,explanatory:{...art,id:config.id,labels,order,
        en:{title:config.id==='R045-REALITY-CHECK'?'Is the option real?':'Need and shortcut',
          alt:config.id==='R045-REALITY-CHECK'?'Possible paths pass through a lens that distinguishes reality from fantasy.':'A real need connects with more than one possible response.'},
        es:{title:config.heading,alt:config.id==='R045-REALITY-CHECK'?'Una lente ayuda a distinguir una opción real de la fantasía.':'De una necesidad real pueden partir varias respuestas.'}},cues,clip:{duration_seconds:end-start}}}];
  });
  const additions=[];
  if(replaced.some(row=>row.id===checks.id) && !rows.some(row=>row.start<warning.end && row.end>warning.start)) additions.push(warning);
  const evidence=evidenceFollowups[0];
  if(rows.some(row=>matches(row,oldChecks)) && !rows.some(row=>row.start<evidence.end && row.end>evidence.start)) additions.push(evidenceRow(evidence));
  return additions.length ? [...replaced,...additions].sort((a,b)=>a.start-b.start) : replaced;
}
