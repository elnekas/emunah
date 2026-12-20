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

export function refineR042Hunger(sourceKey,rows){
  if(sourceKey!==source) return rows;
  const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
  const previous={type:'topic',lesson:'A09',language:'es',heading:'Escuchar el cuerpo sin darle el mando',start:2130.02,end:2188.48};
  const matches=(row,rule)=>Object.entries(rule).every(([k,v])=>row[k]===v);
  const topic=rows.find(row=>matches(row,previous));
  const conflict=rows.some(row=>row!==topic && row.start<range.end && row.end>range.start);
  return rows.flatMap(row=>{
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
}
