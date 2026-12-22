import { refineR042RecognitionCare } from '../data/recording-r042-recognition-care.mjs';
import { refineR042NeedLookback } from '../data/recording-r042-need-lookback.mjs';
import { refineR042LateApplications } from '../data/recording-r042-late-applications.mjs';
import { refineR042CareApplications } from '../data/recording-r042-care-applications.js';
import { refineR045Reality } from '../data/recording-r045-reality.js';
import { refineR042Hunger } from '../data/recording-r042-hunger.js';
import { refineR041Independence } from '../data/recording-r041-independence.js';
import { sourceWatchTiming } from '../data/source-watch-timing.js';
import { legacyTopicCues, recentTopicCues } from '../data/source-extra-visuals.js';
import { classOverviews } from '../data/source-class-overviews.js';
import { lessonTopicMaps } from '../data/source-lesson-topic-maps.js';
import { buildWatchScenes } from './lesson-watch.js';
import { sourceApprovedImportedDiagram } from '../data/imported-lesson-assets.js';
import { refineR059Awareness } from '../data/recording-r059-awareness.js';
import { refineR059SpaceTime } from '../data/recording-r059-space-time.js';

const normalize = s => (s || '').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
const compact = s => String(s || '').trim();
const figure = (kind, labels) => ({
  kind: kind === 'hierarchy' ? 'levels' : ['chain','group','levels','facets'].includes(kind) ? kind : 'group',
  steps: labels.filter(Boolean).slice(0,5).map(row => typeof row === 'string' ? { primary: row } :
    ({ primary: compact(row.primary), secondary: compact(row.secondary) })),
});
const chapterId = row => row.type + ':' + (row.lesson || row.key) + ':' + (row.ordinal || row.heading || '');
const exactSourceKey = key => key === 'T14' ? 'T13' : key;
export const sourceHasTimedVisuals = key => !!(sourceWatchTiming[exactSourceKey(key)]?.length || recentTopicCues[key]?.length || legacyTopicCues[key]?.length);
export function sourceWatchCoverageLabel(film, hasTimedVisuals, language) {
  const es=language==='es';
  const reviewed=film?.reviewedThrough;
  if (Number.isFinite(reviewed) && reviewed>0)
    return es ? 'Inicio revisado; escenas seleccionadas después' : 'Opening reviewed; selected scenes thereafter';
  if (film && !Number.isFinite(reviewed))
    return es ? 'Narración y visuales en orden original' : 'Narration and visuals in spoken order';
  if (hasTimedVisuals || reviewed===0)
    return es ? 'Escenas parciales' : 'Selected passages visualized';
  return es ? 'Con mapa de la clase' : 'Includes a class map';
}
export function sourceLessonKeys(sourceKey) {
  return [...new Set([
    ...(sourceWatchTiming[exactSourceKey(sourceKey)] || []).map(row => row[2]),
    ...(recentTopicCues[sourceKey] || []).map(row => row.lesson),
    ...(legacyTopicCues[sourceKey] || []).map(row => row[2]),
  ].filter(Boolean))];
}
export function sourceIntervals(sourceKey, lessons) {
  const cache = new Map();
  const scenes = (key, language) => {
    const lesson = lessons.get(key);
    if (!lesson) return [];
    const id = key + language;
    if (!cache.has(id)) cache.set(id, buildWatchScenes(lesson, language));
    return cache.get(id);
  };
  const entry = (start, end, key, ordinal, language, heading, scene, level, type) => ({
    start,end,key,lesson:key,ordinal,language,heading,level,type,
    scene:{...scene,heading,image:scene.image?.portrait && level!==3 ? scene.previousImage : scene.image,explanatory:level===3 || sourceApprovedImportedDiagram(scene.explanatory,sourceKey,start,end) ? scene.explanatory : null,cues:[],clip:{duration_seconds:end-start}},
  });
  const exact = (sourceWatchTiming[exactSourceKey(sourceKey)] || []).flatMap(([start, end, key, language, ordinal, heading]) => {
    if (!Number.isFinite(start) || end - start < 4) return [];
    const options = scenes(key, language);
    const target = normalize(heading);
    const same = options.filter(s => normalize(s.heading) === target);
    const scene = same.length === 1 ? same[0] : same.length > 1 && normalize(options[ordinal - 1]?.heading) === target ? options[ordinal - 1] : null;
    if (!scene || (!scene.image?.url && !scene.figure?.steps?.length && !scene.diagram && !scene.explanatory)) return [];
    return [entry(start,end,key,ordinal,language,heading,scene,3,'passage')];
  });
  const reviewed = (recentTopicCues[sourceKey] || []).flatMap(({start,end,lesson:key,language,ordinal,heading,labels,kind,note}) => {
    if (!Number.isFinite(start) || end-start<12) return [];
    const selected = ordinal ? scenes(key,language)[ordinal-1] : null;
    const generated = Array.isArray(labels)&&labels.length>=2 ? figure(kind,labels) : null;
    const scene = generated ? { ...selected, figure:generated, note } : selected;
    if (!scene || (!scene.image?.url && !scene.figure?.steps?.length && !scene.diagram)) return [];
    return [entry(start,end,key || sourceKey,ordinal,language,heading || scene.heading,scene,2,'topic')];
  });
  const broad = (legacyTopicCues[sourceKey] || []).flatMap(([start,end,key,language,ordinal]) => {
    const lesson = lessons.get(key);
    if (!lesson || !Number.isFinite(start) || end-start<12) return [];
    const selected = ordinal ? scenes(key,language)[ordinal-1] : null;
    const theme = lessonTopicMaps[key]?.[language==='es'?1:0];
    if (!theme?.length) return [];
    const heading = selected?.heading || lesson['title_'+language] || lesson.title_en;
    const scene = selected || { heading, figure:figure('group',theme) };
    return [entry(start,end,key,ordinal,language,heading,scene,1,'ledger')];
  });
  // Index a non-overlapping timeline. Precise reviewed excerpts always win, then an
  // authored topic, then ledger alignment. Tiny leftover intervals must not flash.
  const rows = [...exact, ...reviewed, ...broad];
  const points = [...new Set(rows.flatMap(row=>[row.start,row.end]))].sort((a,b)=>a-b);
  const result=[];
  for (let i=1;i<points.length;i++){
    const start=points[i-1],end=points[i];
    const row=rows.filter(x=>x.start<=start&&x.end>=end).sort((a,b)=>b.level-a.level||b.start-a.start||a.end-b.end)[0];
    if(!row) continue;
    const prev=result.at(-1), id=chapterId(row);
    if (prev?.id===id && prev.end===start) prev.end=end;
    else result.push({...row,start,end,id});
  }
  const intervals=result.filter(row=>row.end-row.start>=(row.level===3?4:10)).map(row=>({
    ...row, scene:{...row.scene, clip:{duration_seconds:row.end-row.start}},
  }));
  const aligned = refineR041Independence(sourceKey, refineR059SpaceTime(sourceKey, refineR059Awareness(sourceKey, intervals)));
  return refineR042RecognitionCare(sourceKey, refineR042NeedLookback(sourceKey, refineR042LateApplications(sourceKey, refineR042CareApplications(sourceKey, refineR045Reality(sourceKey, refineR042Hunger(sourceKey, aligned))))));
}

export function classOverviewScene(sourceKey,title,intervals,lessonLinks,lessons,language) {
  const [kind,...labels]=classOverviews[sourceKey] || ['group'];
  const match=intervals.find(x=>x.scene.image?.url);
  const thematicArt=lessonLinks.flatMap(key=>buildWatchScenes(lessons.get(key) || {},language)).find(x=>x.image?.url)?.image;
  return {heading:title,figure:labels.length ? figure(kind,labels) : null,image:match?.scene.image || thematicArt || null};
}

export function intervalAt(intervals, time) {
  const i = intervals.findLastIndex(({ start, end }) => start <= time && time < end);
  return i < 0 ? null : { ...intervals[i], index: i };
}
export function navigationFor(intervals, time) {
  return { previous:intervals.findLast(cue=>cue.start<time-3),next:intervals.find(cue=>cue.start>time+.3) };
}


// An in-progress film supersedes the old timings only on its reviewed prefix.
// The earlier excerpt/overview timings still play on the unreviewed tail.
export function combineReviewedPrefix(prefix, previous, cutoff, reviewedBeatIds = [], refinedLedgerBeatIds = []) {
  if (!Number.isFinite(cutoff)) return prefix;
  const before = prefix.filter(row => row.end <= cutoff);
  const after = previous.flatMap(row => {
    const start = Math.max(cutoff, row.start);
    if (start >= row.end || row.end-start < (row.type==='passage' ? 4 : 10)) return [];
    return [{...row,start,scene:{...row.scene,clip:{...row.scene.clip,duration_seconds:row.end-start}}}];
  });
  if (!reviewedBeatIds.length && !refinedLedgerBeatIds.length) return [...before,...after];
  // A separately reviewed scene may fill a gap, never trim an older source interval.
  const islands=prefix.filter(row => row.start>=cutoff && row.type==='mapped' && reviewedBeatIds.includes(row.id)
    && !after.some(other => row.start<other.end && other.start<row.end));
  // Only an explicitly approved exact scene can replace part of one broad ledger row.
  // Leave competing excerpts, edited intervals and other reviewed timings intact.
  let result=[...before,...after,...islands];
  for (const row of prefix) {
    if (row.start<cutoff || row.type!=='mapped' || !refinedLedgerBeatIds.includes(row.id)) continue;
    const overlapping=result.filter(old=>row.start<old.end && old.start<row.end);
    if (overlapping.length!==1) continue;
    const [fallback]=overlapping;
    if (fallback.type!=='ledger' || fallback.key!==row.key || fallback.language!==row.language
      || row.start<fallback.start || row.end>fallback.end) continue;
    const slice=(start,end)=>({...fallback,start,end,scene:{...fallback.scene,
      clip:{...fallback.scene.clip,duration_seconds:end-start}}});
    result=result.flatMap(old=>old!==fallback?[old]:[
      ...(old.start<row.start?[slice(old.start,row.start)]:[]),
      row,
      ...(row.end<old.end?[slice(row.end,old.end)]:[]),
    ]);
  }
  return result.sort((a,b)=>a.start-b.start);
}
