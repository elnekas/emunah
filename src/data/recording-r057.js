const key='EMU-L26-R057';
// The class uses travel and turbulence to distinguish choices, their effects, and the overall direction.
export const r057Film={
  sourceKey:key,language:'es',duration:2658.346667,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:2231.50,status:'unreviewed',title:'Antes de la comparación con el viaje'},
    {id:key+'-B02',start:2231.50,end:2268.06,status:'mapped',lesson:'A19',ordinal:7,
      canonicalHeading:'La Interacción Armoniosa de Dos Modelos de Gobierno',
      title:'Decisión y turbulencia',concept:'A19.s7',kind:'branch',
      labels:['Tu decisión','Turbulencia','Rumbo de fondo']},
    {id:key+'-B03',start:2268.06,end:2658.346667,status:'unreviewed',title:'Después de la comparación con el viaje'}
  ]
};
export const r057TravelVisual={
  id:'R057-VIAJE-TURBULENCIA',variant:'imported',url:'/visuals/r057-viaje-turbulencia.svg',order:['choice','rougher','direction'],
  labels:[
    {id:'choice',x_pct:27,y_pct:42,en:'Your choice',es:'Tu decisión',detail:{
      en:'You can choose what to do with your life.',
      es:'Puedes decidir qué hacer con tu vida.'}},
    {id:'rougher',x_pct:51,y_pct:74,en:'Turbulence',es:'Turbulencia',detail:{
      en:'A poor choice can make the journey harder.',
      es:'Una mala decisión puede complicar el viaje.'}},
    {id:'direction',x_pct:89,y_pct:39,en:'The larger direction',es:'Rumbo de fondo',detail:{
      en:'A rough stretch does not erase the direction or the consequences.',
      es:'Un tramo difícil no borra el rumbo ni las consecuencias.'}}
  ],
  en:{title:'The journey changes with your choices',alt:'A plane reaches a fork in the sky. A smooth route passes above the clouds; a winding route crosses rougher weather. Both point toward the same light on the horizon.',note:'The travel analogy cannot tell us why a hardship happened.'},
  es:{title:'Las decisiones cambian el trayecto',alt:'Un avión llega a una bifurcación en el cielo. Una ruta suave pasa sobre las nubes y otra, más sinuosa, atraviesa turbulencia. Las dos apuntan hacia la misma claridad en el horizonte.',note:'La comparación no explica por qué sufrimos.'}
};
export const r057TravelCues=new Map([[key+'-B02',[[2232.14,'choice'],[2245.34,'rougher'],[2258.58,'direction']]]]);
