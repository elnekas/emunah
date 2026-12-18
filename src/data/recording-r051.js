// An island within the original class timeline; the broad source cues fill their own separate spans.
const key='EMU-L26-R051';
export const r051Film={
  sourceKey:key,language:'es',duration:2218.154667,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:578.80,status:'unreviewed',title:'Antes de la comparación entre las dos orillas'},
    {id:key+'-B02',start:578.80,end:658.84,status:'mapped',lesson:'A12',ordinal:1,
      canonicalHeading:'Los estrechos del alma: Metzar Yam',title:'La otra orilla: ¿qué cambia cuando la alcanzo a ver?',concept:'A12.s1',kind:'contrast',
      labels:['Mar abierto','La costa de enfrente','La experiencia del límite']},
    {id:key+'-B03',start:658.84,end:2218.154667,status:'unreviewed',title:'Después de la comparación entre las dos orillas'}
  ]
};
export const r051StraitVisual={
  id:'R051-SEA-AND-STRAIT',variant:'imported',url:'/visuals/r051-sea-and-strait.svg',order:['open','opposite','constriction'],
  labels:[
    {id:'open',x_pct:66,y_pct:22,en:'Beyond my sight',es:'Más allá de mi vista',detail:{
      en:'The far shore exists. From here I cannot see it, so the open sea gives me a sense of something beyond my reach.',
      es:'La otra orilla existe. Desde aquí no la alcanzo a ver; ante el mar abierto siento que hay algo más allá de mi alcance.'}},
    {id:'opposite',x_pct:81,y_pct:67,en:'The other shore comes into view',es:'Se ve la costa de enfrente',detail:{
      en:'At a strait, I still have water in front of me. But now my gaze meets land on the other side.',
      es:'En un estrecho sigo teniendo agua delante de mí. Pero ahora mi mirada alcanza tierra al otro lado.'}},
    {id:'constriction',x_pct:48,y_pct:88,en:'What a visible limit changes',es:'Lo que cambia al ver el límite',detail:{
      en:'The teacher uses the strait as an image of Mitzrayim: what felt wide open now feels hemmed in. The contrast is in what I experience, not in whether the sea has an end.',
      es:'El maestro usa el estrecho como imagen de Mitzrayim: lo que parecía abierto ahora se siente ceñido entre dos orillas. El contraste está en mi experiencia, no en si el mar tiene fin.'}}
  ],
  en:{title:'When can I see the other shore?',alt:'Two sea views from the same headland. Above, a line of sight fades toward the open horizon. Below, it meets an opposite shore, and a bracket marks the visible span.',note:'The sea is finite in both views. The difference is whether the other shore is in sight.'},
  es:{title:'¿Cuándo alcanzo a ver la otra orilla?',alt:'Dos vistas desde el mismo promontorio. Arriba, la línea de la mirada se pierde hacia el horizonte. Abajo, llega a la orilla de enfrente; un corchete señala la distancia que ahora se puede abarcar.',note:'En ambas vistas el mar es finito. Lo que cambia es si alcanzo a ver la otra orilla.'}
};
export const r051StraitCues=new Map([[key+'-B02',[[578.80,'open'],[591.92,'opposite'],[644.84,'constriction']]]]);
