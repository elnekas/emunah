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

export function refineR045Reality(sourceKey,rows){
  if(sourceKey!==source) return rows;
  return rows.flatMap(row=>{
    // At this point the teacher discusses personal fit among *real* options.
    // Leave it unillustrated rather than presenting the old, contradictory card.
    if(matches(row,wronglyNamed)) return [];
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
}
