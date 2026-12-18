const key='EMU-L26-R058';
// The teacher compares asking for a cause of the entire causal framework to asking what lies north of the North Pole.
export const r058Film={
  sourceKey:key,language:'es',duration:2275.946667,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:1175.20,status:'unreviewed',title:'Antes del ejemplo del Polo Norte'},
    {id:key+'-B02',start:1175.20,end:1214.90,status:'mapped',lesson:'A05',ordinal:3,
      canonicalHeading:'Más allá del efecto dominó',
      title:'¿Qué queda al norte del Polo Norte?',concept:'A05.s3',kind:'contrast',
      labels:['Causa y efecto','El Polo Norte','La cadena entera']},
    {id:key+'-B03',start:1214.90,end:2275.946667,status:'unreviewed',title:'Después del ejemplo del Polo Norte'}
  ]
};
export const r058PoleVisual={
  id:'R058-POLO-NORTE',variant:'imported',url:'/visuals/r058-polo-norte.svg',order:['cause','pole','whole'],
  labels:[
    {id:'cause',x_pct:67,y_pct:33,en:'Cause and effect',es:'Causa y efecto',detail:{
      en:'Within time, one event can cause the next.',
      es:'Dentro del tiempo, un hecho puede causar el siguiente.'}},
    {id:'pole',x_pct:23.75,y_pct:20.5,en:'The North Pole',es:'El Polo Norte',detail:{
      en:'On Earth, you can head north to the pole, but not farther north.',
      es:'En la Tierra puedes ir al norte hasta el polo, pero no más al norte.'}},
    {id:'whole',x_pct:74,y_pct:77,en:'The whole chain',es:'La cadena entera',detail:{
      en:'The class treats Hashem as the source of the whole chain, not one more piece within it.',
      es:'Hashem es la fuente de la cadena entera, no una ficha más.'}}
  ],
  en:{title:'What lies north of the North Pole?',alt:'Three meridians converge on the pole, with no northbound arrow beyond it. On the right, dominoes show events that cause one another; a single brace spans the whole chain.',note:'The brace marks what the explanation is about. It does not show where Hashem is.'},
  es:{title:'¿Qué queda al norte del Polo Norte?',alt:'Tres meridianos convergen en el polo; ninguna flecha sigue hacia el norte. A la derecha, las fichas muestran causas sucesivas y una llave abarca la cadena completa.',note:'La llave abarca el sistema; no señala un lugar donde esté Hashem.'}
};
export const r058PoleCues=new Map([[key+'-B02',[[1182.30,'cause'],[1189.18,'pole'],[1203.00,'whole']]]]);
