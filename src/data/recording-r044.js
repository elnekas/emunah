// This small island uses the original English track. The rest of the class keeps its existing topics.
const key='EMU-L26-R044';
export const r044Film={
  sourceKey:key,language:'en',duration:2430.570667,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:1480.45,status:'unreviewed',title:'Earlier material: retain existing class visuals'},
    {id:key+'-B02',start:1480.45,end:1521.66,status:'mapped',lesson:'A07',ordinal:7,
      canonicalHeading:'Defining the Realm of the Nonphysical',
      title:'One is half of two. What would twice the love mean?',concept:'A07.s7',kind:'contrast',
      labels:['One unit, repeated','Two relationships','No unit of affection']},
    {id:key+'-B03',start:1521.66,end:2430.570667,status:'unreviewed',title:'Later material: retain existing class visuals'},
  ],
};
export const r044ComparingVisual={
  id:'R044-RATIO-AND-AFFECTION',variant:'imported',url:'/visuals/r044-ratio-and-affection.svg',
  order:['unit','bonds','ratio'],
  labels:[
    {id:'unit',x_pct:9,y_pct:16,en:'One is half of two',es:'Uno es la mitad de dos',
      detail:{en:'Count the same tile once on the left and twice on the right. The numbers have an exact relationship without the number one itself having a physical size.',es:'Cuenta la misma ficha una vez a la izquierda y dos a la derecha. Los números tienen una relación exacta sin que el número uno en sí tenga un tamaño físico.'}},
    {id:'bonds',x_pct:9,y_pct:50,en:'Two bonds, no ranking required',es:'Dos vínculos, sin tener que ordenarlos',
      detail:{en:'The question shifts to love for one’s parents. Each thread represents a relationship, not an amount. Nobody has to choose one parent over the other.',es:'La pregunta pasa al cariño por los padres. Cada hilo representa un vínculo, no una cantidad. Nadie tiene que elegir entre sus padres.'}},
    {id:'ratio',x_pct:9,y_pct:83,en:'Where is the unit of love?',es:'¿Cuál sería la unidad de cariño?',
      detail:{en:'Even if someone can describe a difference in affection, that does not supply a unit they can double. The ratio from the tiles no longer applies.',es:'Aunque alguien pueda describir una diferencia de cariño, eso no proporciona una unidad que se pueda duplicar. La proporción de las fichas ya no se aplica.'}},
  ],
  en:{title:'Can a relationship have a ratio?',alt:'A single tile faces two identical tiles. Below, a child is connected to two parents by gold threads. A measuring strip ends before a heart, leaving the proposed multiplier unanswered.',note:'A difference can be meaningful without being a numerical ratio.'},
  es:{title:'¿Puede medirse un vínculo por una proporción?',alt:'Una ficha se compara con dos idénticas. Más abajo, dos hilos unen a un niño con sus padres. Una regla termina antes de un corazón: la proporción propuesta queda sin respuesta.',note:'Una diferencia puede ser significativa sin ser una proporción numérica.'},
};
export const r044ComparingCues=new Map([[key+'-B02',[[1480.45,'unit'],[1498.34,'bonds'],[1514.32,'ratio']]]]);
