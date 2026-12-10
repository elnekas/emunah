import { torahCitations, torahMentions } from '../data/torah-citations.js';

const safeLink = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && ['www.sefaria.org','www.sefaria.org.il','sefaria.org','sefaria.org.il','mechon-mamre.org','www.mechon-mamre.org'].includes(url.hostname) ? url.href : '';
  } catch { return ''; }
};

export const torahTime = seconds => {
  if (!Number.isFinite(seconds) || seconds < 0) return '';
  const s = Math.floor(seconds);
  return (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60))
    + ':' + String(s % 60).padStart(2, '0');
};

const mentions = torahMentions.filter(m => torahCitations[m.id] &&
  typeof m.sourceKey === 'string' && Number.isFinite(m.at) && m.at >= 0);

function entry(id) {
  const quote = torahCitations[id];
  return { ...quote, id, url: safeLink(quote.url) };
}

export function citationsForLesson(lessonKey) {
  const related = mentions.filter(m => Array.isArray(m.lessonKeys) && m.lessonKeys.includes(lessonKey));
  const scoped = Object.entries(torahCitations).filter(([, quote]) => Array.isArray(quote.lessonKeys) && quote.lessonKeys.includes(lessonKey)).map(([id]) => id);
  return [...new Set([...related.map(m => m.id), ...scoped])].map(id => {
    const matches = related.filter(m => m.id === id);
    return { ...entry(id), mentions: matches.filter(m => !m.parallel), notes: matches.find(m => m.notes)?.notes ?? torahCitations[id].notes,
      parallel: matches.length > 0 && matches.every(m => m.parallel) };
  });
}

export function citationsForRecording(sourceKey) {
  const timed = mentions.filter(m => m.sourceKey === sourceKey).sort((a, b) => a.at - b.at)
    .map(m => ({ ...entry(m.id), at: m.at, notes: m.notes, parallel: m.parallel }));
  const readings = Object.entries(torahCitations)
    .filter(([id, quote]) => quote.relatedRecordingKeys?.includes(sourceKey) && !timed.some(m => m.id === id))
    .map(([id]) => ({ ...entry(id), parallel: true, relatedReading: true }));
  return [...timed, ...readings];
}
