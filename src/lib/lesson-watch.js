import { explainerCues } from '../data/lesson-explainer-cues.js';
import { splitArticle } from './article-parts.js';
import { getStructuredHeading, getStructuredSections } from './lesson-content.js';
import { teachingSectionClips } from './section-audio.js';
import { getChapterVisual } from './chapter-visual-review.js';

import { lessonExplanatoryVisual } from '../data/explanatory-visuals.js';
import { importedLessonArt } from '../data/imported-lesson-assets.js';

// Return -1 once there is no next scene in the selected playback sequence.
export function nextWatchIndex(scenes, previous, skipSilent) {
  for (let index = previous + 1; index < scenes.length; index++) {
    if (!skipSilent || scenes[index].clip) return index;
  }
  return -1;
}

// Before editorial, phrase-level cues exist, use one clear opening illustration and
// a short section-level diagram beat; do not imply word-level synchronization.
export function sectionVisualAt(scene, seconds) {
  if (scene.explanatory) return { view:'diagram', at:0 };
  const hasArt = Boolean(scene.image?.url);
  const hasDiagram = Boolean(scene.figure?.steps?.length || scene.diagram?.diagram_url || scene.diagram?.diagram_json);
  if (!hasArt) return { view: hasDiagram ? 'diagram' : 'idea', at: 0 };
  const length = scene.clip?.duration_seconds || 0;
  if (!hasDiagram || !length) return { view: 'art', at: 0 };
  if (length < 14) return { view: 'art', at: 0 };
  const diagramAt = Math.min(6, length * .28);
  const returnAt = length >= 32 ? Math.min(length - 7, Math.max(24, length * .76)) : length;
  if (seconds < diagramAt) return { view: 'art', at: 0 };
  if (seconds < returnAt) return { view: 'diagram', at: diagramAt, until: returnAt };
  return { view: 'art', at: returnAt };
}

// Derive the diagram build from the same clock as narration and seeking.
export function diagramProgressAt(scene, cue, seconds) {
  if (cue?.view !== 'diagram' || !scene.clip) return null;
  const end = cue.until ?? scene.cues?.find(beat => beat.at > cue.at)?.at ?? scene.clip.duration_seconds;
  const period = Math.max(.1, (end - cue.at) * .78);
  return Math.min(1, Math.max(0, (seconds - cue.at) / period));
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
    const explanatory = lessonExplanatoryVisual(lesson.lesson_key,i+1,language,part.heading);
    // A source recording's highlight clock is never applied to a different lesson clip.
    const authored = explanatory ? null : explainerCues[clip?.section_key];
    const cues = authored && Math.abs(authored.duration - clip.duration_seconds) < 0.45 ? authored.beats : [];
    const previousImage = vision?.image || (matchingStructured?.illustration_url ? { url: matchingStructured.illustration_url } : null);
    return {
      previousImage,
      cues,
      explanatory,
      heading: part.heading,
      body: part.body || '',
      image: importedLessonArt(lesson.lesson_key,i+1,language,part.heading) || previousImage,
      figure: vision?.figure?.steps?.length ? vision.figure : null,
      diagram: matchingStructured?.diagram_json || matchingStructured?.diagram_url ? matchingStructured : null,
      clip: clips[i] || null,
    };
  });
}

// Leave the narration clock untouched: drop fleeting cards, not words or seek points.
export function pacedBeats(beats = [], duration = 0) {
  return beats.filter((beat, i) => {
    const dwell = (beats[i + 1]?.at ?? duration) - beat.at;
    const readingSeconds = Math.min(7.5, Math.max(4.8, (beat.text?.length || 0) / 15 + 1.7));
    return i === 0 || dwell >= (beat.highlight != null ? 3.2 : readingSeconds);
  });
}
