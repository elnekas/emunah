import {geminiCourseDiagrams} from './gemini-course-assets.js';

const source='EMU-L26-R041';
const original={type:'topic',lesson:'A08',ordinal:6,language:'es',heading:'El pan de la vergüenza',start:39.8,end:89.8};
const range={start:57.95,end:117.77};
const canonical=geminiCourseDiagrams['A08-S04-D01'];
const details={
  mold_result:{en:'The mold illustrates a finished result received from outside; it is a lesson illustration, not an example spoken here.',es:'El molde ilustra un resultado acabado que se recibe de fuera. Es una imagen de la lección.'},
  no_choice:{en:'Likeness to Hashem in this respect cannot simply be handed to us. It requires room to choose.',es:'No basta recibir un resultado acabado: en ese aspecto, parecernos a Hashem exige poder elegir.'},
  earned_choices:{en:'The same capacity to choose gives us room to grow or to harm ourselves.',es:'Poder elegir nos permite crecer, pero también perjudicarnos.'}
};
const visual={...canonical,id:'R041-INDEPENDENCE',labels:canonical.labels.map(label=>({...label,detail:details[label.id]}))};
const cuePoints=[[96.54,'no_choice'],[105.62,'earned_choices']];

export function refineR041Independence(sourceKey,rows){
  if(sourceKey!==source) return rows;
  const topic=rows.find(row=>Object.entries(original).every(([k,v])=>row[k]===v));
  if(!topic || rows.some(row=>row!==topic && row.start<range.end && row.end>range.start)) return rows;
  const heading='La independencia no se puede regalar';
  return rows.flatMap(row=>row!==topic?[row]:[
    {...row,end:range.start,scene:{...row.scene,clip:{duration_seconds:range.start-row.start}}},
    {...row,...range,id:'R041-INDEPENDENCE-05795',ordinal:4,type:'mapped',isFilm:true,heading,
      scene:{heading,explanatory:visual,clip:{duration_seconds:range.end-range.start},cues:cuePoints.map(([at,id])=>({
        at:at-range.start,highlight:visual.labels.findIndex(label=>label.id===id),view:'diagram',
      }))}}
  ]);
}
