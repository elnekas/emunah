import { libraryPath } from './source-library.js';

// Reading-only example from the Spanish T25 class (B17/B18), paraphrased.
// The timestamps refer to the original full class, not to either A01 §5 lesson clip.
const lessonKey = 'A01';
const ordinal = 5;
const headings = {
  en: 'Placing Known Objects on the Stage of Consciousness',
  es: 'Colocar objetos conocidos en el escenario de la conciencia',
};
const copy = {
  en: {
    title: 'Example from the Spanish class',
    note: 'Reading note, separate from the lesson audio.',
    text: 'In a film, you see the characters speak and hear a voice-over without seeing who’s speaking. A cutaway can show you something the characters in the main scene don’t see. It’s like imagining yourself saying something without actually saying it.',
  },
  es: {
    title: 'Ejemplo de la clase en español',
    note: 'Nota de lectura, aparte del audio de la lección.',
    text: 'En una película ves hablar a los personajes y oyes una voz en off sin ver a quien habla. Un corte puede mostrarte algo que los personajes de la escena principal no ven. Algo parecido pasa cuando imaginas que dices algo sin decirlo realmente.',
  },
};
const moments = [
  { source:'T25', beat:'T25-B17', time:820.31, en:'Voice-over (13:40)', es:'Voz en off (13:40)' },
  { source:'T25', beat:'T25-B18', time:845.33, en:'The cutaway (14:05)', es:'El corte de escena (14:05)' },
];
export function readingExampleForSection(key, section, language, heading) {
  if (key !== lessonKey || section !== ordinal || (language !== 'en' && language !== 'es') || heading !== headings[language]) return null;
  return {
    ...copy[language],
    links: moments.map(m => ({
      title:m[language], href:libraryPath(m), source:m.source, beat:m.beat, time:m.time,
    })),
  };
}
