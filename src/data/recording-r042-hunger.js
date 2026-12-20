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

export function refineR042Hunger(sourceKey,rows){
  if(sourceKey!==source) return rows;
  const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
  const previous={type:'topic',lesson:'A09',language:'es',heading:'Escuchar el cuerpo sin darle el mando',start:2130.02,end:2188.48};
  const matches=(row,rule)=>Object.entries(rule).every(([k,v])=>row[k]===v);
  const topic=rows.find(row=>matches(row,previous));
  const conflict=rows.some(row=>row!==topic && row.start<range.end && row.end>range.start);
  return rows.flatMap(row=>{
    // The class is discussing the angels' objection here, not accepting help or reciprocity.
    if(matches(row,stale)) return [];
    if(row!==topic || conflict) return [row];
    return [
      {...row,end:range.start,scene:{...row.scene,clip:{duration_seconds:range.start-row.start}}},
      {...row,...range,id:'R042-HUNGER-216977',ordinal:6,type:'mapped',isFilm:true,heading,
        scene:{heading,explanatory:visual,clip:{duration_seconds:range.end-range.start},cues:cuePoints.map(([at,id])=>({
          at:at-range.start,highlight:visual.labels.findIndex(label=>label.id===id),view:'diagram',
        }))}}
    ];
  });
}
