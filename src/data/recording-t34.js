// Exact class instruction inside one broad legacy S02 overview, on the original audio clock.
export const t34Film = {
  sourceKey:'T34', language:'en', duration:2691.733333, reviewedThrough:0,
  refinedLedgerBeatIds:['T34-B02'],
  beats:[
    {id:'T34-B01',start:0,end:227.32,status:'unreviewed',title:'The earlier matched passages remain available'},
    {id:'T34-B02',start:227.32,end:247.16,status:'mapped',
      lesson:'S02',ordinal:1,canonicalHeading:'The Path of the Just: Foundation for Growth',
      title:'Check the direction, then take the step',concept:'T34.watchfulness-and-zerizut',
      kind:'contrast',labels:['Watchfulness checks the choice','Zerizut gets you moving']},
    {id:'T34-B03',start:247.16,end:2691.733333,status:'unreviewed',title:'The later matched passages remain available'},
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
