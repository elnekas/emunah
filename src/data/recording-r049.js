// One reviewed island on the original Spanish audio clock, not a review of the full recording.
const key='EMU-L26-R049';
export const r049Film={
  sourceKey:key,language:'es',duration:2337.856,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:1883.56,status:'unreviewed',title:'Antes de este ejemplo: se conservan los visuales previos de la clase'},
    {id:key+'-B02',start:1883.56,end:1916.32,status:'mapped',lesson:'A03',ordinal:4,
      canonicalHeading:'Límites y la elección de la autolimitación',
      title:'Piedras en la playa: poner un límite a la propia acción',concept:'A03.s4',kind:'contrast',
      labels:['Una distancia que se repite','Piedras que caen y ruedan','Elegir dónde colocar la siguiente piedra']},
    {id:key+'-B03',start:1916.32,end:2337.856,status:'unreviewed',title:'Después de este ejemplo: se conservan los visuales previos de la clase'},
  ],
};
export const r049MeasureVisual={
  id:'R049-MEASURED-PEBBLES',variant:'imported',url:'/visuals/r049-measured-pebbles.svg',
  order:['spacing','fall','place'],
  labels:[
    {id:'spacing',x_pct:44,y_pct:8,en:'The same interval repeats',es:'Se repite la misma distancia',
      detail:{en:'On the beach, each stone lies ten centimetres from the next. It is the spacing, not the shape of one stone, that prompts the question.',es:'En la playa hay diez centímetros de una piedra a la siguiente. La pregunta surge por esa distancia repetida, no por la forma de una piedra.'}},
    {id:'fall',x_pct:59,y_pct:47,en:'Falling does not set an interval',es:'Al caer no guardan una distancia',
      detail:{en:'Loose pebbles bounce and roll. Where one stops does not set where the next one will land.',es:'Las piedritas sueltas rebotan y ruedan. El lugar donde termina una no fija dónde caerá la siguiente.'}},
    {id:'place',x_pct:74,y_pct:79,en:'Wait for the mark, then place',es:'Esperar la marca para colocar la piedra',
      detail:{en:'Someone choosing where to set each stone can hold back until the next mark. The class uses that restraint as an example of acting deliberately.',es:'Quien decide dónde poner cada piedra puede esperar hasta la siguiente marca. Esa capacidad de contenerse ilustra una acción deliberada.'}},
  ],
  en:{title:'Why ten centimetres matters',alt:'Three rows compare equal ten-centimetre gaps, loose stones rolling to uneven stops, and a hand setting a stone on the next measured mark.',note:'The class contrasts what can happen when stones fall with what a person can choose to repeat.'},
  es:{title:'¿Por qué importan los diez centímetros?',alt:'Tres filas contrastan intervalos iguales de diez centímetros, piedras que ruedan a distancias desiguales y una mano que coloca la siguiente piedra sobre una marca.',note:'La clase contrasta lo que ocurre al caer las piedras con lo que una persona elige repetir.'},
};
export const r049MeasureCues=new Map([[key+'-B02',[[1883.56,'spacing'],[1897.22,'fall'],[1911.58,'place']]]]);
