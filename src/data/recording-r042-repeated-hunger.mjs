// Local candidate, not wired to an app. Keep the picture and bounds of the first food example untouched.
export const originalStart=2337.47, originalEnd=2367.41;
const source='EMU-L26-R042', canonicalUrl='/visuals/gemini/A09-S06-D01.svg';
const anchors=[[2338.23,'hunger_signal'],[2342.85,'junction'],[2355.77,'hunger_signal'],[2364.51,'junction']];
export function addRepeatedHunger(sourceKey,rows){
 if(sourceKey!==source||rows.some(r=>r.start<originalEnd&&r.end>originalStart))return rows;
 const original=rows.find(r=>r.start===2169.77&&r.end===2198.26);
 const base=original?.scene?.explanatory;
 if(!base||base.url!==canonicalUrl)return rows;
 const known=['hunger_signal','junction','directed_response'];
 if(!known.every(id=>base.labels?.some(l=>l.id===id)))return rows;
 const labels=base.labels.map(l=>({...l,detail:
   l.id==='hunger_signal'?{en:'In the example, something tasty recalls the familiar feeling of satisfying hunger.',es:'En el ejemplo, algo sabroso recuerda la sensación conocida de saciar el hambre.'}:
   l.id==='junction'?{en:'Distinguish the feeling of relief from knowing that the underlying need was met.',es:'Distingue el alivio del hambre de saber que se atendió la necesidad de fondo.'}:
   {en:'The diagram allows for a fitting response; the class does not prescribe a particular choice here.',es:'El diagrama permite una respuesta adecuada; aquí la clase no recomienda una elección concreta.'}}));
 const explanatory={...base,id:'R042-HUNGER-RELIEF-AND-NEED',labels};
 const start=originalStart,end=originalEnd,heading='Saciar el hambre no responde a toda la pregunta';
 const item={source,start,end,id:'R042-REPEATED-HUNGER-233747',key:'A09',lesson:'A09',language:'es',heading,type:'mapped',isFilm:true,scene:{heading,explanatory,clip:{duration_seconds:end-start},cues:anchors.map(([t,k])=>({at:t-start,view:'diagram',highlight:labels.findIndex(l=>l.id===k)}))}};
 return [...rows,item].sort((a,b)=>a.start-b.start);
}
