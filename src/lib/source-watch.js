import { sourceWatchTiming } from '../data/source-watch-timing.js';
import { buildWatchScenes } from './lesson-watch.js';

const normalize = s => (s || '').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
export function sourceIntervals(sourceKey, lessons) {
  const cache = new Map();
  return (sourceWatchTiming[sourceKey] || []).flatMap(([start, end, key, language, ordinal, heading]) => {
    const lesson = lessons.get(key);
    if (!lesson || !Number.isFinite(start) || end - start < 4) return [];
    const id = key + language;
    if (!cache.has(id)) cache.set(id, buildWatchScenes(lesson, language));
    const options = cache.get(id);
    const target = normalize(heading);
    // Exact published heading, not ordinal alone: future editorial changes must not swap the artwork.
    const same = options.filter(s => normalize(s.heading) === target);
    const scene = same.length === 1 ? same[0] : same.length > 1 && normalize(options[ordinal - 1]?.heading) === target ? options[ordinal - 1] : null;
    if (!scene || (!scene.image?.url && !scene.figure?.steps?.length && !scene.diagram)) return [];
    return [{ start, end, key, ordinal, language, scene: { ...scene, cues: [], clip: { duration_seconds: end - start } } }];
  });
}

export function intervalAt(intervals, time) {
  const i = intervals.findLastIndex(({ start, end }) => start <= time && time < end);
  return i < 0 ? null : { ...intervals[i], index: i };
}

export function navigationFor(intervals, time) {
  return {
    previous: intervals.findLast(cue => cue.start < time - 3),
    next: intervals.find(cue => cue.start > time + .3),
  };
}
