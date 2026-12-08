import { lessonExcerptOrigins } from '../data/lesson-excerpt-origins.js';
import { headingToken } from './recording-first.js';
export function locateLessonExcerpt(clip, currentHeading) {
  const row=lessonExcerptOrigins[clip?.section_key];
  if(!row || !Number.isFinite(clip.duration_seconds) || Math.abs(row[3]-clip.duration_seconds)>.45 ||
     !headingToken(clip.heading) || headingToken(row[4])!==headingToken(clip.heading) || headingToken(row[4])!==headingToken(currentHeading)) return null;
  return {source:row[0],start:row[1],end:row[2]};
}
