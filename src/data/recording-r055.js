const key='EMU-L26-R055';
// Narrow example only. The two road paths are visible to an observer, not caused by observation.
export const r055Film={
  sourceKey:key,language:'en',duration:2601.813333,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:2088.10,status:'unreviewed',title:'Before the rooftop example'},
    {id:key+'-B02',start:2088.10,end:2119.18,status:'mapped',lesson:'A03',ordinal:7,
      canonicalHeading:'Divine Knowledge and Genuine Human Agency',
      title:'Seeing what will happen is not making it happen',concept:'A03.s7',kind:'group',
      labels:['A view from above','Two separate routes','Seeing is not causing']},
    {id:key+'-B03',start:2119.18,end:2601.813333,status:'unreviewed',title:'After the rooftop example'}
  ]
};
export const r055RooftopVisual={
  id:'R055-SEEING-NOT-CAUSING',variant:'imported',url:'/visuals/r055-seeing-not-causing.svg',order:['viewpoint','routes','causality'],
  labels:[
    {id:'viewpoint',x_pct:26,y_pct:15,en:'A view from above',es:'Una vista desde arriba',detail:{
      en:'The teacher puts a person on a roof where they can see both streets at once.',
      es:'El maestro sitúa a una persona en una azotea desde la que puede ver ambas calles a la vez.'}},
    {id:'routes',x_pct:71,y_pct:51,en:'Two routes converge',es:'Dos rutas convergen',detail:{
      en:'A car on each street is heading toward the same intersection.',
      es:'En cada calle hay un auto que se dirige al mismo cruce.'}},
    {id:'causality',x_pct:51,y_pct:53,en:'Seeing is not causing',es:'Ver no es causar',detail:{
      en:'The observer can see that the paths meet without making either car move.',
      es:'Quien observa puede ver dónde se cruzan las rutas sin hacer que se mueva ninguno de los autos.'}}
  ],
  en:{title:'The rooftop view and the two routes',alt:'A person on a roof looks at two cars approaching one intersection. The cars are separate; arrows follow the roads, and a dotted sightline extends from the rooftop.',note:'The example separates what the observer sees from what the drivers do.'},
  es:{title:'La vista desde la azotea y las dos rutas',alt:'Desde una azotea, una persona mira dos autos que se acercan al mismo cruce. Los autos están separados, las flechas siguen las calles y una línea punteada indica la vista desde la azotea.',note:'El ejemplo distingue lo que observa una persona de lo que hacen quienes conducen.'}
};
export const r055RooftopCues=new Map([[key+'-B02',[[2093.33,'viewpoint'],[2098.73,'routes'],[2103.86,'causality']]]]);
