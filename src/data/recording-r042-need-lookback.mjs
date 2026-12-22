// Original class-clock refinement of an already mapped (not new) A09 topic.
// Reuse the exact preceding day-planner SVG; preserve the older topic and bounds.
const source='EMU-L26-R042';
const previousId='R042-ANTICIPATE-NEEDS-208726';
const targetId='topic:A09:Escuchar el cuerpo sin darle el mando';
const url='/visuals/source-watch/R042-ANTICIPATE-NEEDS.svg';
const start=2130.02,end=2169.77;
const labels=[
 {id:'urgent',x_pct:122/420*100,y_pct:138/300*100,en:'What feels urgent?',es:'¿Qué urge ahora?',detail:{en:'An immediate urge draws attention. It does not, by itself, identify what you need.',es:'Un antojo reclama atención inmediata, pero por sí solo no te dice qué necesitas.'}},
 {id:'lookback',x_pct:308/420*100,y_pct:195/300*100,en:'Look back before blaming',es:'Investiga antes de juzgar',detail:{en:'In the class example, instead of calling yourself lazy for feeling tired, ask how you have been sleeping and eating.',es:'En el ejemplo de la clase, en vez de tacharte de flojo por sentir cansancio, pregúntate cómo has dormido y cómo te has alimentado.'}}
];
export function refineR042NeedLookback(sourceKey,rows){
 if(sourceKey!==source)return rows;
 const prior=rows.find(r=>r.id===previousId&&r.end===start&&r.scene?.explanatory?.url===url);
 const target=rows.find(r=>r.id===targetId&&r.start===start&&r.end===end&&r.lesson==='A09'&&r.language==='es');
 if(!prior||!target||target.scene?.explanatory||target.scene?.cues?.length)return rows;
 const original=prior.scene.explanatory;
 const explanatory={...original,id:'R042-NEED-LOOKBACK',order:labels.map(l=>l.id),labels,
 en:{title:'Look for the need behind the urge',alt:original.en.alt},
 es:{title:'Busca la necesidad detrás del antojo',alt:original.es.alt}};
 const cues=[{at:2130.38-start,highlight:0,view:'diagram'},{at:2140.94-start,highlight:1,view:'diagram'}];
 return rows.map(r=>r===target?{...r,scene:{...r.scene,explanatory,cues}}:r);
}
