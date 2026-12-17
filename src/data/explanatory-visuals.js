import { t34DirectionVisual,t34SafeguardsVisual,t34DishVisual } from './recording-t34.js';
import { importedRecordingCues } from './imported-recording-cues.js';
import { theaterAfterScenery } from './recording-36-theater-after-scenery.js';
import { sustainedBeforeNoticing } from './recording-36-sustained-before-noticing.js';
import { beyondDistanceVisual } from './recording-31-beyond-distance.js';
import { reinsVisual } from './recording-37-reins.js';
import { climbAimsVisual } from './recording-37-climb-aims.js';
import { pianoVisual } from './recording-37-pressure-piano.js';
import { effortVisual } from './recording-37-same-effort.js';
import { normalizeVisual } from './recording-22-normalize-visual.js';
import { fairnessVisual } from './recording-22-fairness-visual.js';
import { reorientVisual } from './recording-22-reorient-visual.js';
import { consolationVisual } from './recording-22-consolation-visual.js';
import { pressureVisual } from './recording-37-pressure-visual.js';
import { needVisual } from './recording-37-need-visual.js';
import { earthVisual } from './recording-37-working-earth.js';
import { choiceLenses } from './recording-37-choice-lenses.js';
import { frontierVisual } from './recording-37-choice-visual.js';
import { batchOnePlacements,batchOneVisuals } from './explanatory-visuals-batch-one.js';
import { importedVisualByKey } from './imported-lesson-assets.js';
import { reviewedA01Placements } from './a01-reviewed-assets.js';
import { geminiCoursePlacements } from './gemini-course-assets.js';

// An explanatory visual is indexed separately from artwork, topic cards, and lesson placement.
export const explanatoryVisuals = {
  'NV26.B31': {
    variant:'capacity',
    en:{title:'Full is not the same as without limits',labels:['The cup is full','Water beyond the cup','Completeness without lack'],note:'The rim sets what “full” means. The ocean shows what that limit leaves out. Shalem isn’t a bigger container; the analogy stops there.'},
    es:{title:'Estar lleno no es lo mismo que no tener límites',labels:['La taza está llena','Agua fuera de la taza','Plenitud sin carencia'],note:'El borde define qué significa «llena». El océano muestra lo que queda fuera. Shalem no es un recipiente más grande: ahí termina la analogía.'},
    source:'EMU-NATIVE-2026-10-14-R26', beat:'EMU-NATIVE-2026-10-14-R26-B31',
    cues:[[2043.59,2],[2053.71,0],[2066.51,2],[2073.87,0],[2079.71,2],[2094.19,1],[2104.23,0],[2122.15,2]],
  },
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
export const explanatoryVisual = key => (key==='T34.wash-dishes-thoroughly' ? t34DishVisual : key==='T34.safeguards-upon-safeguards' ? t34SafeguardsVisual : key==='T34.watchfulness-and-zerizut' ? t34DirectionVisual : key==='NV36.stage-ground' ? theaterAfterScenery : key==='NV36.sustained-before-noticing' ? sustainedBeforeNoticing : key==='NV31.beyond-distance' ? beyondDistanceVisual : key==='NV37.yield-not-trust' ? reinsVisual : key==='NV37.climb-aims' ? climbAimsVisual : key==='NV37.practice-under-threat' ? pianoVisual : key==='NV37.same-effort' ? effortVisual : key==='NV37.working-earth' ? earthVisual : key==='NV37.frontier-recap' ? choiceLenses : key==='NV37.frontier' ? frontierVisual : key==='NV37.need' ? pressureVisual : key==='NV37.diagnosis' ? needVisual : key==='NV22.b19' ? fairnessVisual : key==='NV22.b20' ? normalizeVisual : key==='NV22.b21' ? reorientVisual : key==='NV22.b23' ? consolationVisual : importedVisualByKey(key==='NV36.trust-tested' ? 'A13-S08-D01' : key==='NV36.two-ways' ? 'A01-S07-D01' : key==='NV36.support-awareness' ? 'A05-S05-D01' : key==='NV36.next-stage' ? 'A02-S07-D01' : key==='NV36.pause-stage' ? 'A05-S08-D01' : key==='NV38.story-recap' ? 'A03-S07-D01' : key==='NV38.board-recap' ? 'A03-S05-D01' : key==='NV22.b18-awareness' ? 'A01-S07-D01' : key==='NV37.blessing-partnership' ? 'A09-S07-D01' : key)) || (Object.hasOwn(explanatoryVisuals,key) ? explanatoryVisuals[key] : Object.hasOwn(batchOneVisuals,key) ? batchOneVisuals[key] : null);

const lessonVisuals = {
  ...batchOnePlacements,
  'A04:3': {concept:'NV26.B31',en:'Shalem: The Affirmative Center',es:'Shalem: El centro afirmativo'},
  ...geminiCoursePlacements,
  ...reviewedA01Placements,
  'A01:2': {concept:'A01-S02-D01',en:'How Daat Builds a Logical World',es:'Cómo Daat construye un mundo lógico'},
};
const normalizedTitle = value => String(value || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export function lessonExplanatoryVisual(lessonKey,ordinal,language,heading){
  const match=lessonVisuals[lessonKey+':'+ordinal];
  return match && normalizedTitle(match[language])===normalizedTitle(heading) ? explanatoryVisual(match.concept) : null;
}

export function explanatoryCues(visual,source,beat,start,end){
  const imported = importedRecordingCues(visual,source,beat,start,end);
  if (imported.length) return imported;
  if (visual?.source !== source || visual?.beat !== beat) return [];
  return visual.cues.filter(([at])=>at>=start && at<end).map(([at,highlight])=>({at:at-start,highlight,view:'diagram'}));
}
