// A class example on the unedited audio clock; it is not a new section in the written lesson.
const key='EMU-L26-R052';
export const r052Film={
  sourceKey:key,language:'es',duration:2478.848,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:1511.02,status:'unreviewed',title:'Antes del ejemplo del astronauta'},
    {id:key+'-B02',start:1511.02,end:1543.62,status:'mapped',lesson:'A12',ordinal:6,
      canonicalHeading:'Yosef y sus hermanos: El exilio del soñador',title:'Por qué el niño esconde su sueño de ser astronauta',concept:'A12.s6',kind:'chain',
      labels:['El sueño de ser astronauta','Las notas como barrera','El sueño que se esconde']},
    {id:key+'-B03',start:1543.62,end:2478.848,status:'unreviewed',title:'Después del ejemplo del astronauta'}
  ]
};
export const r052DreamVisual={
  id:'R052-ASTRONAUT-DREAM',variant:'imported',url:'/visuals/r052-astronaut-dream.svg',order:['dream','grades','hide'],
  labels:[
    {id:'dream',x_pct:28,y_pct:29,en:'The dream he had',es:'El sueño que tenía',detail:{
      en:'The teacher imagines a child who wanted to be an astronaut. The drawing stands for a future the child once pictured.',
      es:'El maestro imagina a un niño que quería ser astronauta. El dibujo representa un futuro que ese niño se imaginaba.'}},
    {id:'grades',x_pct:64,y_pct:43,en:'Grades become a barrier',es:'Las notas se vuelven una barrera',detail:{
      en:'He thinks his school marks put that future out of reach. This is his judgment about himself, not a rule about becoming an astronaut.',
      es:'Piensa que con sus notas no podrá llegar a ser astronauta. Es la conclusión que saca sobre sí mismo, no un requisito para ser astronauta.'}},
    {id:'hide',x_pct:67,y_pct:80,en:'The dream goes into hiding',es:'Esconde el sueño',detail:{
      en:'He stops talking about it, then says that it belongs to the child he used to be. The drawing slips out of sight; it has not been erased.',
      es:'Deja de hablar del sueño y luego dice que eso era de niño. El dibujo queda guardado: ya no se ve, pero no se ha borrado.'}}
  ],
  en:{title:'How a childhood dream gets put away',alt:'An illustrated sequence on a desk: a child’s drawing of a rocket aiming toward the moon, a school grade sheet crossing its flight path, then a closed notebook with the drawing tucked inside.',note:'The notebook illustrates the class example. The barrier is what the child infers from his grades.'},
  es:{title:'Cómo se guarda un sueño de infancia',alt:'Sobre un escritorio: un dibujo infantil de un cohete rumbo a la luna, una hoja de calificaciones que cruza su trayectoria y un cuaderno cerrado con el dibujo guardado dentro.',note:'El cuaderno ilustra el ejemplo de la clase. La barrera es lo que el niño deduce de sus notas.'}
};
export const r052DreamCues=new Map([[key+'-B02',[[1511.02,'dream'],[1521.92,'grades'],[1530.80,'hide']]]]);
