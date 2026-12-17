// Exact class instruction inside one broad legacy S02 overview, on the original audio clock.
export const t34Film = {
  sourceKey:'T34', language:'en', duration:2691.733333, reviewedThrough:0,
  refinedLedgerBeatIds:['T34-B02','T34-B04'],
  beats:[
    {id:'T34-B01',start:0,end:227.32,status:'unreviewed',title:'The earlier matched passages remain available'},
    {id:'T34-B02',start:227.32,end:247.16,status:'mapped',
      lesson:'S02',ordinal:1,canonicalHeading:'The Path of the Just: Foundation for Growth',
      title:'Check the direction, then take the step',concept:'T34.watchfulness-and-zerizut',
      kind:'contrast',labels:['Watchfulness checks the choice','Zerizut gets you moving']},
    {id:'T34-B03',start:247.16,end:2308.98,status:'unreviewed',title:'The existing matched passages remain available'},
    {id:'T34-B04',start:2308.98,end:2371.71,status:'mapped',
      lesson:'S02',ordinal:6,canonicalHeading:'Navigating the Threshold of Growth: Recklessness versus Discomfort',
      title:'When a safeguard becomes an obstacle',concept:'T34.safeguards-upon-safeguards',
      kind:'contrast',labels:['Protection from real danger','Safeguards pile up','Torah study gets blocked']},
    {id:'T34-B05',start:2371.71,end:2691.733333,status:'unreviewed',title:'The later matched passages remain available'},
  ],
};

// Source artwork for a single occurrence; this does not replace imagery in S02.
export const t34DirectionVisual = {
    id:'T34-DIRECTION-AND-STEP',variant:'imported',url:'/visuals/t34-direction-and-step.svg',
    order:['check','act'],
    labels:[
      {id:'check',x_pct:43,y_pct:24,en:'Watchfulness: Does this go toward my goal?',es:'Vigilancia: ¿Esto me acerca a mi meta?',
        detail:{en:'Pause at the fork and check whether the choice is good and where it leads. One path heads away from the goal.',es:'Detente en la bifurcación y pregunta si la decisión es buena y hacia dónde te lleva. Un camino se aleja de la meta.'}},
      {id:'act',x_pct:55,y_pct:70,en:'Zerizut: Get up and do the good',es:'Zerizut: Levántate y haz el bien',
        detail:{en:'Knowing the direction is not yet walking it. The class describes getting off the couch and actually doing what moves us toward the goal.',es:'Saber la dirección no es lo mismo que recorrer el camino. La clase habla de levantarse del sofá y hacer lo que nos acerca a la meta.'}},
    ],
    en:{title:'Check the direction, then take the step',alt:'Above, a person pauses at a fork: the dashed path veers away from the golden tree; the marked path leads to it. Below, the person leaves the couch and their footprints follow that path.',note:'Watchfulness checks the choice. Zerizut is the energy to carry out the good choice.'},
    es:{title:'Comprueba la dirección y da el paso',alt:'Arriba, una persona se detiene en una bifurcación: el sendero punteado se aleja del árbol dorado; el otro lleva hasta él. Abajo, la persona deja el sofá y sus huellas siguen ese sendero.',note:'La vigilancia te ayuda a evaluar la decisión. La zerizut te impulsa a llevar a cabo la buena decisión.'},
    source:'T34',beat:'T34-B02',cues:[[228.06,0],[237.64,1]],
  };

// A comparison authored for this moment. The route, rail and sefer illustrate the class.
export const t34SafeguardsVisual = {
  id:'T34-SAFEGUARDS',variant:'imported',url:'/visuals/t34-safeguards.svg',
  order:['protection','layers','study'],
  labels:[
    {id:'protection',x_pct:46,y_pct:25,en:'A real danger calls for care',es:'Un peligro real exige cuidado',
      detail:{en:'The rail protects against the drop beside the walkway. The teacher explains that trusting Hashem does not mean ignoring actual danger.',es:'La baranda protege de la caída junto al camino. En la clase se explica que confiar en Hashem no significa ignorar un peligro real.'}},
    {id:'layers',x_pct:47,y_pct:69,en:'Safeguards upon safeguards',es:'Precaución tras precaución',
      detail:{en:'The lower walkway has no drop. Barriers spread across it as each precaution calls for another.',es:'En el camino inferior no hay caída. Las barreras lo atraviesan a medida que cada precaución da lugar a otra.'}},
    {id:'study',x_pct:91,y_pct:67,en:'The good we meant to do gets blocked',es:'Se impide el bien que queríamos hacer',
      detail:{en:'The open book is out of reach. The Ramchal describes precautions that build until Torah study and serving Hashem get set aside.',es:'El libro abierto queda fuera de alcance. El Ramjal describe cómo las precauciones pueden acumularse hasta desplazar el estudio de Torá y el servicio a Hashem.'}},
  ],
  en:{title:'When a safeguard becomes an obstacle',alt:'Above, a rail runs along the edge of a steep drop and leaves a path open. Below, three gates cross an otherwise level path; a person stops before them while an open book waits on the other side.',note:'The rail and the gates are illustrations. The distinction is what a safeguard protects and what it ends up preventing.'},
  es:{title:'Cuando una precaución se vuelve un obstáculo',alt:'Arriba, una baranda bordea un desnivel pronunciado y deja libre el paso. Abajo, tres rejas cruzan un camino llano; una persona se detiene ante ellas y al otro lado queda un libro abierto.',note:'La baranda y las rejas son ilustraciones. La diferencia está en qué protege una precaución y qué termina impidiendo.'},
  source:'T34',beat:'T34-B04',cues:[[2311.86,0],[2327.21,1],[2347.16,2]],
};
