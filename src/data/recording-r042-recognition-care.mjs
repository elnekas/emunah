// Original-clock local-only candidate. Classroom example, not generalized relationship advice.
const source='EMU-L26-R042';
export const originalStart=2415.58,originalEnd=2426.40;
const visual={
 id:'R042-RECOGNITION-AND-CARE',variant:'imported',url:'/visuals/source-watch/R042-RECOGNITION-AND-CARE.svg',
 order:['connection','identity'],
 en:{title:'Being valued for who you are',alt:'Two people in a quiet conversation, with attentive gaze and warmth directed toward the other person’s whole self.'},
 es:{title:'Ser querido por quien eres',alt:'Dos personas conversan con calma; la atención y el cariño se dirigen a la persona en su totalidad.'},
 labels:[
  {id:'connection',x_pct:208/420*100,y_pct:84/300*100,en:'Attention, care and love',es:'Atención, cariño y amor',
   detail:{en:'In this classroom example, the teacher identifies attention, affection and love as the needs being sought.',es:'En este ejemplo de clase, el maestro identifica la atención, el cariño y el amor como las necesidades que se buscan.'}},
  {id:'identity',x_pct:294/420*100,y_pct:180/300*100,en:'Valued for who you are',es:'Que te quieran por quien eres',
   detail:{en:'The focus is being loved for who you are; one momentary signal of attention does not establish that the deeper need has been met.',es:'El énfasis está en que te quieran por quien eres; una señal momentánea de atención no demuestra que se haya atendido la necesidad de fondo.'}}
 ]
};
const anchors=[[2417.84,'connection'],[2422.68,'identity']];
export function draftRecognitionCareRow(){
 const start=originalStart,end=originalEnd,heading=visual.es.title;
 return {id:'R042-RECOGNITION-CARE-241558',source,start,end,key:'A09',lesson:'A09',language:'es',type:'mapped',isFilm:true,heading,
  scene:{heading,explanatory:visual,clip:{duration_seconds:end-start},cues:anchors.map(([t,id])=>({at:t-start,highlight:visual.labels.findIndex(l=>l.id===id),view:'diagram'}))}};
}
export function refineR042RecognitionCare(sourceKey,rows){
 if(sourceKey!==source)return rows;
 const next=draftRecognitionCareRow();
 if(rows.some(r=>r.id===next.id||(r.start<next.end&&r.end>next.start)))return rows;
 // Preserve the known previous R042 source occurrence; do not guess in a divergent branch.
 const previous=rows.find(r=>r.id==='R042-REPEATED-HUNGER-233747'&&r.start===2337.47&&r.end===2367.41);
 if(!previous)return rows;
 return [...rows,next].sort((a,b)=>a.start-b.start);
}
