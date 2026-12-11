// An explanatory visual is indexed separately from artwork, topic cards, and lesson placement.
export const explanatoryVisuals = {
  'NV22.b16': {
    variant:'projection',
    en:{title:'How a self-image becomes a prediction', labels:['I see myself as small','I assume that’s what they see','I act on that assumption'], note:'The class describes a feedback loop: how I act can change how others respond.'},
    es:{title:'Cómo la imagen propia se vuelve una predicción',labels:['Me veo pequeño','Supongo que así me ven','Actúo según esa suposición'],note:'La clase describe un círculo: mi forma de actuar puede cambiar cómo me responden.'},
    source:'EMU-NATIVE-2026-07-27-R22', beat:'EMU-NATIVE-2026-07-27-R22-B16',
    cues:[[1374.22,0],[1383.22,1],[1402.66,2]],
  },
  'NV22.b17': {
    variant:'defense',
    en:{title:'How feeling unworthy can turn into hostility',labels:['“I’m not worthy of care”','“I have to fend for myself”','I turn against others'],note:'The class traces one possible path to baseless hatred, not the only one.'},
    es:{title:'Cómo sentirse indigno puede llevar a la hostilidad',labels:['«No merezco que me cuiden»','«Tengo que defenderme solo»','Me vuelvo contra los demás'],note:'La clase traza un posible camino hacia el odio gratuito, no el único.'},
    source:'EMU-NATIVE-2026-07-27-R22', beat:'EMU-NATIVE-2026-07-27-R22-B17',
    cues:[[1429.48,0],[1446.48,1],[1452.48,2],[1466.96,0],[1488.97,2]],
  },
};
export const explanatoryVisual = key => Object.hasOwn(explanatoryVisuals,key) ? explanatoryVisuals[key] : null;
export function explanatoryCues(visual,source,beat,start,end){
  if (visual?.source !== source || visual?.beat !== beat) return [];
  return visual.cues.filter(([at])=>at>=start && at<end).map(([at,highlight])=>({at:at-start,highlight,view:'diagram'}));
}

