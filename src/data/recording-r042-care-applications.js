// Draft, intentionally independent from the existing owner preview. Do not deploy unreviewed.
// Original-clock ASR phrase matching; no oral Torah attribution or inferred audio edits.
const source='EMU-L26-R042';
const horse={
  id:'R042-HORSE-RETURN',variant:'imported',url:'/visuals/source-watch/R042-HORSE-RETURN.svg',
  order:['wander','care','return','structure'],
  en:{title:'Returning to reliable care',alt:'A horse in open pasture can take a path back to ready hay in an open stable.'},
  es:{title:'Volver a un cuidado confiable',alt:'Un caballo en la pradera puede regresar por un camino al heno preparado en un corral abierto.'},
  labels:[
    {id:'wander',x_pct:69/420*100,y_pct:143/300*100,en:'Wandering freely',es:'Salir libremente',detail:{en:'The horse can still go out and run in the pasture.',es:'El caballo todavía puede salir y correr por la pradera.'}},
    {id:'care',x_pct:319/420*100,y_pct:162/300*100,en:'Food ready and waiting',es:'Comida preparada',detail:{en:'It knows where its food will be, already prepared in the corral.',es:'Sabe dónde tiene su comida, ya preparada en el corral.'}},
    {id:'return',x_pct:190/420*100,y_pct:229/300*100,en:'Returning on its own',es:'Volver por sí solo',detail:{en:'It may return voluntarily because its food is available there.',es:'Puede regresar por sí solo porque allí tiene su comida.'}},
    {id:'structure',x_pct:249/420*100,y_pct:192/300*100,en:'A reliable routine',es:'Una estructura confiable',detail:{en:'In the analogy, reliable provision of needs helps cooperation grow.',es:'En la analogía, atender las necesidades de forma confiable ayuda a desarrollar la cooperación.'}}
  ]
};
const rest={
  id:'R042-REST-CONNECTION',variant:'imported',url:'/visuals/source-watch/R042-REST-CONNECTION.svg',
  order:['rest','connection','options','routes'],
  en:{title:'More than one way to meet a real need',alt:'Paths from a window representing rest and a pair of friends representing connection lead to practical options, coffee, a park, and a book.'},
  es:{title:'Más de una forma de atender una necesidad real',alt:'Desde una ventana que representa el descanso y dos amigas que representan la conexión, los caminos llevan a distintas opciones: café, parque y libro.'},
  labels:[
    {id:'rest',x_pct:153/420*100,y_pct:48/300*100,en:'Time to clear your head',es:'Un espacio para despejarte',detail:{en:'Having space to rest and clear your head is a real need.',es:'Tener un espacio para descansar y despejarte es una necesidad real.'}},
    {id:'connection',x_pct:318/420*100,y_pct:52/300*100,en:'Friendship and community',es:'Amistades y comunidad',detail:{en:'Time for friendships and community also matters.',es:'El tiempo para las amistades y la comunidad también importa.'}},
    {id:'options',x_pct:207/420*100,y_pct:210/300*100,en:'Several practical options',es:'Distintas opciones concretas',detail:{en:'The teacher offers coffee with friends, a park visit, and reading as examples.',es:'El maestro propone ejemplos: tomar un café con amigas, ir al parque o leer.'}},
    {id:'routes',x_pct:194/420*100,y_pct:111/300*100,en:'Choose a fitting route',es:'Elegir una forma adecuada',detail:{en:'There can be several ways to meet a need; the choice should fit the need.',es:'Puede haber varias formas de atender una necesidad; conviene elegir la que corresponda.'}}
  ]
};
const windows=[
 {id:'R042-HORSE-RETURN-179369',start:1793.69,end:1843.37,visual:horse,heading:horse.es.title,at:[[1799.43,'wander'],[1805.93,'care'],[1814.47,'return'],[1828.43,'structure']]},
 {id:'R042-REST-CONNECTION-189648',start:1896.48,end:1927.59,visual:rest,heading:rest.es.title,at:[[1901.94,'rest'],[1905.60,'connection'],[1917.02,'options'],[1923.79,'routes']]}
];
export function draftCareRows(){
 return windows.map(({id,start,end,heading,visual,at})=>({
   id,start,end,source,key:'A09',lesson:'A09',language:'es',
   type:'mapped',isFilm:true,heading,
   // Class application associated with A09 §7, not a claim of an exact section clip.
   scene:{heading,explanatory:visual,clip:{duration_seconds:end-start},
     cues:at.map(([when,label])=>({at:when-start,highlight:visual.labels.findIndex(x=>x.id===label),view:'diagram'}))}
 }));
}
export function refineR042CareApplications(sourceKey,rows){
 if(sourceKey!==source)return rows;
 const added=draftCareRows().filter(next=>!rows.some(row=>row.id===next.id || (row.start<next.end && row.end>next.start)));
 return added.length?[...rows,...added].sort((a,b)=>a.start-b.start):rows;
}
