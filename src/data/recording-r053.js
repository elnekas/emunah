const key='EMU-L26-R053';
// The single verified theater example lives on the original public class clock.
export const r053Film={
  sourceKey:key,language:'en',duration:2238.378667,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:565.60,status:'unreviewed',title:'Before the theater example'},
    {id:key+'-B02',start:565.60,end:589.30,status:'mapped',lesson:'A01',ordinal:5,
      canonicalHeading:'Placing Known Objects on the Stage of Consciousness',
      title:'A theater, a stage, and the person watching',concept:'A01.s5',kind:'group',
      labels:['The theater holds the scene','The stage holds perceptions','The observer watches']},
    {id:key+'-B03',start:589.30,end:2238.378667,status:'unreviewed',title:'After the theater example'}
  ]
};
export const r053TheaterVisual={
  id:'R053-THREE-THINGS',variant:'imported',url:'/visuals/r053-three-things.svg',order:['theater','stage','observer'],
  labels:[
    {id:'theater',x_pct:27,y_pct:19,en:'The theater itself',es:'El teatro entero',detail:{
      en:'You notice you are in a theater without having to know what the building is like.',
      es:'Te das cuenta de que estás en un teatro, aunque no conozcas cómo es el edificio.'}},
    {id:'stage',x_pct:80,y_pct:37,en:'What goes on the stage',es:'Lo que aparece en el escenario',detail:{
      en:'What you perceive, remember, and know belongs to the scene you are watching.',
      es:'Lo que percibes, recuerdas y sabes forma parte de la escena que estás mirando.'}},
    {id:'observer',x_pct:30,y_pct:76,en:'The person watching',es:'Quien observa',detail:{
      en:'The observer is the one watching the scene in the present, not another prop on the stage.',
      es:'Quien observa es quien está mirando la escena ahora, no otro objeto del escenario.'}}
  ],
  en:{title:'One theater, three things to notice',alt:'A cutaway theater surrounds a seated viewer and a stage. The viewer looks toward the illuminated props on the platform: a landscape, an album, and a map marker.',note:'The props illustrate the teacher’s comparison. They stand for perceptions and memories.'},
  es:{title:'Un teatro, tres cosas que distinguir',alt:'Un teatro visto en corte contiene a una persona sentada y un escenario. La persona mira los objetos iluminados sobre la plataforma: un paisaje, un álbum y un marcador de mapa.',note:'Los objetos ilustran la comparación de la clase: representan percepciones y recuerdos.'}
};
export const r053TheaterCues=new Map([[key+'-B02',[[569.77,'theater'],[574.70,'stage'],[586.08,'observer']]]]);
