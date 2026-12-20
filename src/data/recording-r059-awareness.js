// Dec 2 class, original recording clock. Not used by Lesson Watch or other recordings.
const key = 'EMU-L26-R059';
const original = { start:35.14, end:85.14, lesson:'A01', ordinal:7, language:'en', heading:'Where direct awareness begins' };
const visual = {
  id:'R059-DIRECT-AWARENESS',variant:'imported',url:'/visuals/r059-direct-awareness.svg',
  order:['present','senses','world'],
  labels:[
    {id:'present',x_pct:31.75,y_pct:71,en:'Present awareness',es:'Conciencia presente',detail:{
      en:'I am here now. Recognizing that I exist does not require an inference.',
      es:'Estoy aquí, ahora. Reconocer que existo no exige una deducción.'}},
    {id:'senses',x_pct:51,y_pct:58,en:'Through the senses',es:'Por los sentidos',detail:{
      en:'What I know about my surroundings comes through perception and reasoning.',
      es:'Lo que sé de mi entorno pasa por la percepción y el razonamiento.'}},
    {id:'world',x_pct:75.5,y_pct:22.4,en:'The world is still real',es:'El mundo sigue siendo real',detail:{
      en:'A different way of knowing the world does not make it an illusion.',
      es:'Conocer el mundo de otro modo no lo convierte en una ilusión.'}},
  ],
  en:{title:'Two ways of knowing',alt:'A person has a quiet glow that marks awareness of being present. A dotted line from a window marks what they learn through perception.',note:'The window is a metaphor for how we know the world, not a reason to doubt it.'},
  es:{title:'Dos maneras de conocer',alt:'Una luz en la persona representa la conciencia de estar presente. Una línea punteada desde la ventana indica lo que conoce por la percepción.',note:'La ventana representa cómo conocemos el mundo, no una razón para dudar de él.'},
};
const points = [[35.84,0],[51.40,1],[64.54,0],[68.42,2]];
export function refineR059Awareness(sourceKey, rows) {
  if (sourceKey!==key) return rows;
  return rows.map(row=>{
    if (row.type!=='topic' || !Object.entries(original).every(([field,value])=>row[field]===value)) return row;
    return {...row,type:'mapped',isFilm:true,scene:{...row.scene,explanatory:visual,cues:points.map(([at,highlight])=>({
      at:at-row.start,highlight,view:'diagram',
    }))}};
  });
}
