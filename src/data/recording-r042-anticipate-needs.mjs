// Local review candidate, A09 §7 application; A09 §6 related, not a clip or a quotation.
// The alarm and the journal are editorial artwork, not objects used by the teacher.
const source='EMU-L26-R042', start=2087.26, end=2130.02;
const stops=[
 ['listen',92,82,2090.82,'Before the alarm','Antes de la urgencia','You can notice a recurring need before it becomes urgent.','Puedes reconocer una necesidad recurrente antes de que se vuelva urgente.'],
 ['rhythm',286,71,2105.52,'Your daily rhythm','Tu propio ritmo','Look at what rest, meals and movement you need, rather than copying someone else’s routine.','Observa cuánto descanso, alimento y movimiento necesitas tú, sin copiar la rutina de otra persona.'],
 ['company',275,135,2113.24,'Company and quiet','Compañía y silencio','Time with friends and time alone can both matter. Notice when you need each.','Tanto el tiempo con amigos como el tiempo a solas pueden hacerte falta. Observa cuándo necesitas cada uno.'],
 ['urgent',122,138,2130.38,'What feels urgent?','¿Qué urge ahora?','An immediate urge draws attention. It does not, by itself, identify what you need.','Un antojo reclama atención inmediata, pero por sí solo no te dice qué necesitas.'],
 ['lookback',308,195,2140.94,'Look back before blaming','Investiga antes de juzgar','In the class example, instead of calling yourself lazy for feeling tired, ask: How have I been sleeping and eating?','En el ejemplo de la clase, en vez de tacharte de flojo por sentir cansancio, pregúntate: ¿cómo he dormido y cómo me he alimentado?']
];
const visual={
 id:'R042-ANTICIPATE-NEEDS',variant:'imported',url:'/visuals/source-watch/R042-ANTICIPATE-NEEDS.svg',
 order:stops.slice(0,3).map(s=>s[0]),
 en:{title:'What was the body asking for before the alarm?',alt:'A ringing alarm sits on an open journal. A curved arrow returns to the sketches of rest, meals, company and quiet, inviting a look back at the daily pattern.'},
 es:{title:'¿Qué pedía el cuerpo antes de la urgencia?',alt:'Un despertador suena sobre una agenda abierta. Una flecha regresa a los dibujos de descanso, comida, compañía y silencio para invitar a revisar la rutina.'},
 labels:stops.slice(0,3).map(([id,x,y,,en,es,detailEn,detailEs])=>({id,x_pct:x/420*100,y_pct:y/300*100,en,es,detail:{en:detailEn,es:detailEs}}))
};
export function draftAnticipateRow(){
 const heading=visual.es.title;
 return {id:'R042-ANTICIPATE-NEEDS-208726',start,end,source,key:'A09',lesson:'A09',language:'es',type:'mapped',isFilm:true,heading,scene:{heading,explanatory:visual,clip:{duration_seconds:end-start},cues:stops.slice(0,3).map((s,highlight)=>({at:s[3]-start,highlight,view:'diagram'}))}};
}
export function refineR042AnticipateNeeds(sourceKey,rows){
 if(sourceKey!==source)return rows;
 const next=draftAnticipateRow();
 if(rows.some(r=>r.id===next.id||(r.start<end&&r.end>start)))return rows;
 return [...rows,next].sort((a,b)=>a.start-b.start);
}
