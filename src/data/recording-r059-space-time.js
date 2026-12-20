// Dec 2 class, original recording clock. Preserve the distinction between an event and the framework.
const key='EMU-L26-R059';
const prior={id:'topic:A05:3',start:1232.32,end:1288.92,lesson:'A05',ordinal:3,language:'en',type:'topic',heading:'Why adding another link is not a first source'};
const end=1293.58;
const visual={
  id:'R059-SPACE-TIME',variant:'imported',url:'/visuals/r059-space-time.svg',order:['link','grid','limit'],
  labels:[
    {id:'link',x_pct:37.6,y_pct:50.6,en:'One more cause',es:'Una causa más',detail:{
      en:'“What caused the Creator?” treats the Creator as another link in a chain of events.',
      es:'«¿Qué causó al Creador?» trata al Creador como otro eslabón en una cadena de sucesos.'}},
    {id:'grid',x_pct:47.5,y_pct:84.4,en:'The whole grid',es:'La cuadrícula entera',detail:{
      en:'An event has a where and a when. The class is asking where space and time themselves come from.',
      es:'Un suceso tiene un dónde y un cuándo. La clase pregunta de dónde vienen el espacio y el tiempo mismos.'}},
    {id:'limit',x_pct:82.4,y_pct:64.2,en:'Limits of the picture',es:'Límites de la imagen',detail:{
      en:'“Before” already assumes time; “outside” assumes space. Neither is a way to locate Hashem.',
      es:'«Antes» ya supone tiempo; «fuera» supone espacio. Ninguna de esas palabras sirve para ubicar a Hashem.'}},
  ],
  en:{title:'The events and the grid',alt:'Points connect in order on a grid. A gold bracket marks the whole grid rather than a further point.',note:'The lines distinguish events from the framework. They do not show a place outside space.'},
  es:{title:'Los sucesos y la cuadrícula',alt:'Varios puntos se conectan en orden sobre una cuadrícula. Una llave dorada abarca la cuadrícula entera en vez de señalar otro punto.',note:'Las líneas distinguen los sucesos de su marco. No muestran un lugar fuera del espacio.'},
};
const points=[[1232.84,0],[1258.70,1],[1272.00,2]];
export function refineR059SpaceTime(sourceKey,rows) {
  if(sourceKey!==key)return rows;
  return rows.map(row=>{
    if(!Object.entries(prior).every(([field,value])=>row[field]===value))return row;
    if(rows.some(other=>other!==row&&other.start<end&&other.end>row.start))return row;
    return {...row,end,type:'mapped',isFilm:true,scene:{...row.scene,clip:{...row.scene.clip,duration_seconds:end-row.start},explanatory:visual,cues:points.map(([at,highlight])=>({at:at-row.start,highlight,view:'diagram'}))}};
  });
}
