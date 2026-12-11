import { reviewedA01Art,reviewedA01Diagrams,reviewedA01Applications } from './a01-reviewed-assets.js';
import { geminiCourseArt,geminiCourseDiagrams,geminiCourseApplications } from './gemini-course-assets.js';
export const importedA01Diagram = {
  "variant": "imported",
  "id": "A01-S02-D01",
  "url": "/visuals/gemini/A01-S02-D01.svg",
  "labels": [
    {
      "id": "sense_input",
      "x_pct": 15,
      "y_pct": 28,
      "en": "Incoming signals",
      "es": "Señales que llegan",
      "detail": {
        "en": "A face, a sound, and even the feel of the chair all reach your senses.",
        "es": "Un rostro, un sonido y hasta el tacto de la silla llegan a tus sentidos."
      }
    },
    {
      "id": "relevance_sorting",
      "x_pct": 37.5,
      "y_pct": 29,
      "en": "What matters here?",
      "es": "¿Qué importa aquí?",
      "detail": {
        "en": "For recognizing a face, some cues matter more than others.",
        "es": "Para reconocer un rostro, unas señales importan más que otras."
      }
    },
    {
      "id": "background_noise",
      "x_pct": 44,
      "y_pct": 86,
      "en": "Set aside",
      "es": "Se deja de lado",
      "detail": {
        "en": "The chair is still there. Its texture just doesn’t help identify the person.",
        "es": "La silla sigue ahí. Su textura simplemente no ayuda a identificar a la persona."
      }
    },
    {
      "id": "memory_categorization",
      "x_pct": 60,
      "y_pct": 28,
      "en": "Match in memory",
      "es": "Coincidencia en la memoria",
      "detail": {
        "en": "You compare the features you noticed with a face you remember.",
        "es": "Comparas los rasgos que notaste con un rostro que recuerdas."
      }
    },
    {
      "id": "recombination",
      "x_pct": 83,
      "y_pct": 27,
      "en": "Tentative inference",
      "es": "Inferencia provisional",
      "detail": {
        "en": "Recognition lets you draw another conclusion: that may be someone I know, so I might wave.",
        "es": "Reconocer a alguien permite inferir algo más: quizá lo conozco y podría saludarlo."
      }
    },
    {
      "id": "open_to_revision",
      "x_pct": 49,
      "y_pct": 12,
      "en": "Open to revision",
      "es": "Abierto a revisión",
      "detail": {
        "en": "A second look could confirm the match or show it was mistaken.",
        "es": "Una segunda mirada podría confirmar la coincidencia o mostrar que fue un error."
      }
    }
  ],
  "order": [
    "sense_input",
    "relevance_sorting",
    "background_noise",
    "memory_categorization",
    "recombination",
    "open_to_revision"
  ],
  "en": {
    "title": "How Daat builds a logical world",
    "alt": "A single observation of a familiar face passes through relevance sorting, memory categorization, and recombination, while background noise is filtered aside and every step stays open to revision.",
    "note": "A familiar-looking face is one example. We select cues, compare them with memory, and form a conclusion we can revise."
  },
  "es": {
    "title": "Cómo Daat construye un mundo lógico",
    "alt": "Una observación de un rostro familiar pasa por el filtrado de relevancia, la categorización en memoria y la recombinación, mientras el ruido de fondo se descarta y cada paso permanece abierto a revisión.",
    "note": "Un rostro familiar es un ejemplo. Seleccionamos señales, las comparamos con la memoria y formamos una conclusión que podemos revisar."
  }
};
const artHeading = {en:'Familiar Words and the Search for Clarity',es:'Palabras familiares y la búsqueda de claridad'};
const normalize = value => String(value || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export function importedLessonArt(key,ordinal,language,heading) {
  if (!['en','es'].includes(language)) return null;
  const imported=(key==='A01' && reviewedA01Art[ordinal]) || geminiCourseArt[key+':'+ordinal];
  if (imported && normalize(heading)===normalize(imported[language])) {
    return {url:imported.url,portrait:true,alt:imported['alt_'+language],caption:imported['alt_'+language]};
  }
  if (key!=='A01' || ordinal!==1 || normalize(heading)!==normalize(artHeading[language])) return null;
  const caption = language==='es'?'Una lupa junto a dos etiquetas en la mesa de Shabat.':'A magnifying glass beside two tags on the Shabbat table.';
  return {url:'/visuals/gemini/A01-S01-I01.webp',portrait:true,caption,alt:caption};
}
export function sourceApprovedImportedDiagram(visual,source,start,end) {
  return visual?.variant!=='imported' || (visual.id==='A01-S02-D01' && source==='T25' && start===887.9 && end===1047.4);
}

export function importedVisualByKey(key) {
  if (key===importedA01Diagram.id) return importedA01Diagram;
  const ids={...geminiCourseApplications,...reviewedA01Applications};
  const id=Object.hasOwn(ids,key) ? ids[key] : key;
  if (Object.hasOwn(reviewedA01Diagrams,id)) return reviewedA01Diagrams[id];
  return Object.hasOwn(geminiCourseDiagrams,id) ? geminiCourseDiagrams[id] : null;
}
