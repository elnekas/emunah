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
// Original-clock reviewed applications intentionally do not assert edited-media cue timing.
const originalClockReviewVisuals = {
  "R045.weighted-pros-cons": {"id": "R045-WEIGHTED-PROS-CONS", "variant": "imported", "url": "/visuals/r045-weighted-pros-cons-native.svg", "order": ["relative", "veto"], "labels": [{"id": "relative", "x_pct": 26.625, "y_pct": 12, "en": "Weigh relative importance", "es": "Sopesar la importancia relativa", "detail": {"en": "Reasons differ in importance; counting alone is not enough.", "es": "Las razones tienen distinta importancia; contarlas no basta."}}, {"id": "veto", "x_pct": 73.375, "y_pct": 12, "en": "Recognize a decisive constraint", "es": "Reconocer un impedimento decisivo", "detail": {"en": "A genuinely disqualifying condition can remove an option before ordinary trade-offs.", "es": "Un impedimento decisivo puede descartar una opción antes de sopesar las demás ventajas y desventajas."}}], "en": {"title": "Weigh the reasons, not just count them", "alt": "Weigh the reasons, not just count them", "note": "A long list of advantages does not automatically make a choice good. An ordinary drawback may be weighed against the other benefits; a condition that makes the choice unsafe, forbidden or impossible can rule it out regardless of the total. First check whether the option can genuinely be considered, then weigh the advantages and disadvantages that remain."}, "es": {"title": "Sopesa las razones, no solo las cuentes", "alt": "Sopesa las razones, no solo las cuentes", "note": "Una larga lista de ventajas no convierte automáticamente una opción en una buena decisión. Una desventaja ordinaria puede sopesarse frente a los demás beneficios; una condición que vuelve la opción insegura, prohibida o imposible puede descartarla, por muchas ventajas que tenga. Primero comprueba si la opción realmente puede considerarse; luego sopesa las ventajas y desventajas restantes."}},
  "R045.three-decision-filters": {"id": "R045-THREE-DECISION-FILTERS", "variant": "imported", "url": "/visuals/r045-three-filters-native.svg", "order": ["truth", "fit", "use", "reconsider"], "labels": [{"id": "truth", "x_pct": 31.25, "y_pct": 15, "en": "Moach · Truth and falsehood", "es": "Moach · Verdad y mentira", "detail": {"en": "Check reality, evidence and permissible boundaries. If unclear, investigate.", "es": "Comprobar la realidad, las pruebas y los límites de lo permitido. Si falta información, investigar."}}, {"id": "fit", "x_pct": 53.125, "y_pct": 15, "en": "Lev · Good fit or poor fit", "es": "Lev · Lo que me hace bien o no", "detail": {"en": "Among legitimate options, consider the individual’s circumstances and values.", "es": "Entre opciones legítimas, considerar la situación y los valores de la persona."}}, {"id": "use", "x_pct": 75, "y_pct": 15, "en": "Kaved · Practical usefulness", "es": "Kaved · Utilidad práctica", "detail": {"en": "Assess real implementation: resources, usefulness and practical costs.", "es": "Evaluar la ejecución real: recursos, utilidad y costos prácticos."}}, {"id": "reconsider", "x_pct": 53.125, "y_pct": 86.4, "en": "Leave or reconsider a failed option", "es": "Descartar o reconsiderar lo que no pasa el filtro", "detail": {"en": "If a path fails, revisit it honestly rather than inventing a justification.", "es": "Si una opción no pasa, volver a evaluarla con honestidad en lugar de inventar una excusa."}}], "en": {"title": "Three filters for a considered choice", "alt": "Three filters for a considered choice", "note": "Start with Moach: is this a real, sufficiently grounded and permissible option? Then Lev: among legitimate options, is it good for this person, in their circumstances and values? Finally Kaved: will it actually be useful and workable in practice? In the course’s symbolic map, reversing the order makes familiarity or attraction lead and can leave the mind seeking excuses. Personal fit is not a license to set aside Torah obligations."}, "es": {"title": "Tres filtros para una elección consciente", "alt": "Tres filtros para una elección consciente", "note": "Primero, Moach: ¿es una opción real, suficientemente fundamentada y permitida? Después, Lev: entre opciones legítimas, ¿es buena para esta persona, según su situación y sus valores? Por último, Kaved: ¿resultará útil y realizable en la práctica? En el mapa simbólico del curso, invertir el orden hace que la costumbre o la atracción dirijan la decisión y que la mente termine buscando excusas. Lo que me conviene no sustituye mis obligaciones de Torá."}},
  "R061.pain-as-warning": {"id": "R061-PAIN-AS-WARNING", "variant": "imported", "url": "/visuals/r061-pain-as-warning-native.svg", "order": ["warning", "investigate", "care", "silence"], "labels": [{"id": "warning", "x_pct": 16.5625, "y_pct": 32.4, "en": "Feel the warning", "es": "Percibir la señal", "detail": {"en": "Pain can call our attention to a need or injury.", "es": "El dolor puede dirigir nuestra atención hacia una necesidad o lesión."}}, {"id": "investigate", "x_pct": 50.0, "y_pct": 32.4, "en": "Look for the need or harm", "es": "Buscar la necesidad o el daño", "detail": {"en": "A signal does not by itself identify its cause.", "es": "La señal no identifica por sí sola su causa."}}, {"id": "care", "x_pct": 83.4375, "y_pct": 32.4, "en": "Attend to what needs care", "es": "Atender lo que requiere cuidado", "detail": {"en": "Respond to the actual need or harm.", "es": "Atiende la necesidad o el daño real."}}, {"id": "silence", "x_pct": 50.0, "y_pct": 76.0, "en": "No warning is not proof of safety", "es": "Sin señal no significa sin daño", "detail": {"en": "Even when no warning is felt, a problem may be present.", "es": "Aunque no se perciba ninguna señal, puede haber un problema."}}], "en": {"title": "Pain is a warning, not the whole problem", "alt": "A warning leads to investigation and care. A muted warning in a separate lower lane leads to uncertainty, not proof of safety.", "note": "Do not confuse the signal with its cause or treat the absence of warning as certainty."}, "es": {"title": "El dolor es una señal, no todo el problema", "alt": "Una señal conduce a investigar y cuidar. Una señal silenciada, en el carril inferior, conduce a la incertidumbre, no a la certeza de estar a salvo.", "note": "No confundas la señal con su causa ni su ausencia con la certeza."}},
  "R061.moral-awareness-rings": {"id": "R061-MORAL-AWARENESS-RINGS", "variant": "imported", "url": "/visuals/r061-moral-awareness-rings-native.svg", "order": ["self", "signal", "association", "moral"], "labels": [{"id": "self", "x_pct": 50.0, "y_pct": 50.0, "en": "Aware self in reality", "es": "El yo en la realidad", "detail": {"en": "Immediate awareness of existing within reality.", "es": "Conciencia directa de existir dentro de la realidad."}}, {"id": "signal", "x_pct": 60.5, "y_pct": 50.0, "en": "Pleasure and pain", "es": "Placer y dolor", "detail": {"en": "The body alerts us to needs and threats through pleasure and pain.", "es": "El cuerpo nos avisa de necesidades y amenazas mediante el placer y el dolor."}}, {"id": "association", "x_pct": 50.0, "y_pct": 22.5, "en": "Learned associations", "es": "Asociaciones aprendidas", "detail": {"en": "We learn to associate things such as food, water and fire with felt experiences.", "es": "Aprendemos a asociar cosas como el alimento, el agua y el fuego con nuestras sensaciones."}}, {"id": "moral", "x_pct": 32.5, "y_pct": 75.5, "en": "Moral awareness", "es": "Conciencia moral", "detail": {"en": "We recognize good and evil, justice and injustice; particular judgments can be wrong.", "es": "Reconocemos el bien y el mal, lo justo y lo injusto; nuestros juicios concretos pueden ser erróneos."}}], "en": {"title": "Layers of moral awareness", "alt": "Four concentric layers of awareness. A radial arrow indicates how the layers build outward.", "note": "A signal is not a verdict. Pain may demand attention; our interpretation can be mistaken."}, "es": {"title": "Capas de la conciencia moral", "alt": "Cuatro capas concéntricas de conciencia. Una flecha radial indica cómo se construyen desde el centro.", "note": "Una señal no es un veredicto. El dolor puede requerir atención; nuestra interpretación puede ser equivocada."}},
};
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
export const explanatoryVisual = key => (key==='T34.wash-dishes-thoroughly' ? t34DishVisual : key==='T34.safeguards-upon-safeguards' ? t34SafeguardsVisual : key==='T34.watchfulness-and-zerizut' ? t34DirectionVisual : key==='NV36.stage-ground' ? theaterAfterScenery : key==='NV36.sustained-before-noticing' ? sustainedBeforeNoticing : key==='NV31.beyond-distance' ? beyondDistanceVisual : key==='NV37.yield-not-trust' ? reinsVisual : key==='NV37.climb-aims' ? climbAimsVisual : key==='NV37.practice-under-threat' ? pianoVisual : key==='NV37.same-effort' ? effortVisual : key==='NV37.working-earth' ? earthVisual : key==='NV37.frontier-recap' ? choiceLenses : key==='NV37.frontier' ? frontierVisual : key==='NV37.need' ? pressureVisual : key==='NV37.diagnosis' ? needVisual : key==='NV22.b19' ? fairnessVisual : key==='NV22.b20' ? normalizeVisual : key==='NV22.b21' ? reorientVisual : key==='NV22.b23' ? consolationVisual : importedVisualByKey(key==='NV36.trust-tested' ? 'A13-S08-D01' : key==='NV36.two-ways' ? 'A01-S07-D01' : key==='NV36.support-awareness' ? 'A05-S05-D01' : key==='NV36.next-stage' ? 'A02-S07-D01' : key==='NV36.pause-stage' ? 'A05-S08-D01' : key==='NV38.story-recap' ? 'A03-S07-D01' : key==='NV38.board-recap' ? 'A03-S05-D01' : key==='NV22.b18-awareness' ? 'A01-S07-D01' : key==='NV37.blessing-partnership' ? 'A09-S07-D01' : key)) || (Object.hasOwn(explanatoryVisuals,key) ? explanatoryVisuals[key] : Object.hasOwn(originalClockReviewVisuals,key) ? originalClockReviewVisuals[key] : Object.hasOwn(batchOneVisuals,key) ? batchOneVisuals[key] : null);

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
