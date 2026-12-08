import { explainerCues } from '../data/lesson-explainer-cues.js';
import { splitArticle } from './article-parts.js';
import { getStructuredHeading, getStructuredSections } from './lesson-content.js';
import { teachingSectionClips } from './section-audio.js';
import { getChapterVisual } from './chapter-visual-review.js';

// Return -1 once there is no next scene in the selected playback sequence.
export function nextWatchIndex(scenes, previous, skipSilent) {
  for (let index = previous + 1; index < scenes.length; index++) {
    if (!skipSilent || scenes[index].clip) return index;
  }
  return -1;
}

const headingKey = value => String(value || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const localizedBody = (part, lang) => part['body_markdown_' + lang] || part['body_' + lang] || part.body_markdown || part.body || '';

export function buildWatchScenes(lesson, language, clipsByKey = new Map()) {
  const article = splitArticle(lesson['article_markdown_' + language]);
  const structured = getStructuredSections(lesson['ordered_sections_' + language]);
  const source = article.sections.length ? article.sections : structured.map(part => ({
    heading: getStructuredHeading(part, language), body: localizedBody(part, language)
  }));
  const visuals = getStructuredSections(lesson['section_visuals_' + language]);
  const clips = teachingSectionClips(clipsByKey, lesson.lesson_key, language, visuals, source.map(part => part.heading));
  const byHeading = new Map();
  for (const v of visuals) {
    const key = headingKey(v?.heading);
    if (!key) continue;
    if (!byHeading.has(key)) byHeading.set(key, []);
    byHeading.get(key).push(v);
  }
  return source.map((part, i) => {
    const matchedVisual = byHeading.get(headingKey(part.heading))?.shift();
    const vision = matchedVisual ? getChapterVisual(matchedVisual, language) : undefined;
    const matchingStructured = !article.sections.length ? structured[i] :
      structured.find(entry => headingKey(getStructuredHeading(entry, language)) === headingKey(part.heading));
    const clip = clips[i] || null;
    const authored = explainerCues[clip?.section_key];
    const cues = authored && Math.abs(authored.duration - clip.duration_seconds) < 0.45 ? authored.beats : [];
    return {
      cues,
      heading: part.heading,
      body: part.body || '',
      image: vision?.image || (matchingStructured?.illustration_url ? { url: matchingStructured.illustration_url } : null),
      figure: vision?.figure?.steps?.length ? vision.figure : null,
      diagram: matchingStructured?.diagram_json || matchingStructured?.diagram_url ? matchingStructured : null,
      clip: clips[i] || null,
    };
  });
}
