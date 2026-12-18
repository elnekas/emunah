// Only this classroom example is aligned on the original Spanish recording.
const key='EMU-L26-R050';
export const r050Film={
  sourceKey:key,language:'es',duration:2619.477333,reviewedThrough:0,reviewedBeatIds:[key+'-B02'],
  beats:[
    {id:key+'-B01',start:0,end:609.82,status:'unreviewed',title:'Antes del ejemplo del celular'},
    {id:key+'-B02',start:609.82,end:657.32,status:'mapped',lesson:'A17',ordinal:2,
      canonicalHeading:'Neshama, intelecto y la interfaz física',title:'Del código a la imagen en pantalla',concept:'A17.s2',kind:'contrast',
      labels:['El orden de los bits','El celular en acción','La comparación con la persona']},
    {id:key+'-B03',start:657.32,end:2619.477333,status:'unreviewed',title:'Después del ejemplo del celular'},
  ],
};
export const r050PhoneVisual={
  id:'R050-PHONE-PATTERN',variant:'imported',url:'/visuals/r050-phone-pattern.svg',order:['bits','phone','person'],
  labels:[
    {id:'bits',x_pct:12,y_pct:34,en:'The order of the bits',es:'El orden de los bits',detail:{
      en:'The teacher looks beneath the video: the zeros and ones are arranged in a particular order. That pattern carries the instructions.',
      es:'El maestro se fija en lo que hay detrás del video: los ceros y unos están dispuestos en cierto orden. Es esa combinación la que expresa las instrucciones.'}},
    {id:'phone',x_pct:45,y_pct:26,en:'When the phone runs the code',es:'Cuando el celular ejecuta el código',detail:{
      en:'The same instructions can produce a visible result when a phone runs them: a video plays on its screen.',
      es:'Esas mismas instrucciones sí pueden producir un efecto visible cuando el celular las ejecuta: el video se reproduce en la pantalla.'}},
    {id:'person',x_pct:74,y_pct:46,en:'What does that comparison illuminate?',es:'¿Qué nos ayuda a ver esta comparación?',detail:{
      en:'The teacher turns from the screen to a person: what we think, remember and feel is intangible, yet finds expression in the body. The phone is an analogy, not a definition of the soul.',
      es:'El maestro pasa de la pantalla a la persona: lo que pensamos, recordamos y sentimos es intangible, pero también se expresa en el cuerpo. El celular es una comparación, no una definición del alma.'}},
  ],
  en:{title:'How does code become a moving image?',alt:'A ribbon of patterned digits enters a phone with a lit video screen. Beside it, a separate human profile carries an echo of the pattern.',note:'In the class, the phone introduces a question about intellect and its physical expression.'},
  es:{title:'¿Cómo se convierte el código en una imagen en movimiento?',alt:'Una banda de dígitos entra en un celular cuya pantalla muestra un video. A un lado, un perfil humano contiene un eco del patrón.',note:'En la clase, el celular introduce una pregunta sobre el intelecto y su expresión física.'},
};
export const r050PhoneCues=new Map([[key+'-B02',[[609.82,'bits'],[623.10,'phone'],[636.62,'person']]]]);
