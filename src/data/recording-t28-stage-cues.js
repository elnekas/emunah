import { isExtraT28Occurrence, extraT28OriginalCues } from './recording-t28-extra-cues.js';
// Reviewed English speech on the T28 ORIGINAL media clock, not another lesson clip.
// All anchors are stable artist IDs; null explicitly clears rather than inventing a cue.
// The visual and narration stay intact; this is highlighting, not path-reveal animation.
export const t28StageScope = Object.freeze({source:'T28',beat:'T28-B33',start:2279.68,end:2361.34,sourceSeconds:3022.848,visual:'A01-S05-D01',url:'/visuals/gemini/A01-S05-D01.svg'});
const anchors=Object.freeze({fixed_stage:[50,13],prop_name:[21,40],prop_memory:[14,45]});
const timings=Object.freeze([
  [2293.10,'fixed_stage'], // explicit stage/theater analogy
  [2302.88,'prop_name'],  // explicitly names the listener's name
  [2304.62,'prop_memory'], // explicitly mentions childhood memories
  [2308.29,null], // other mental content: don't infer a specific pictured prop
  [2322.54,'fixed_stage'], // explicitly reiterates everything on the stage; exercise continues
  [2356.28,null], // question turns toward what remains; next beat handles observer
]);
export function t28StageCues(visual,source,beat,start,end) {
 if(isExtraT28Occurrence(source,beat))return extraT28OriginalCues(visual,source,beat,start,end);
 const s=t28StageScope;
 if(source!==s.source||beat!==s.beat||start!==s.start||end!==s.end||visual?.variant!=='imported'||visual.id!==s.visual||visual.url!==s.url||!Array.isArray(visual.labels)||!Array.isArray(visual.order))return [];
 // Fail closed if a revised diagram no longer preserves any of the three reviewed coordinates.
 for(const [id,[x,y]] of Object.entries(anchors)){
  if(!visual.order.includes(id)||visual.labels.filter(l=>l.id===id&&l.x_pct===x&&l.y_pct===y).length!==1||visual.labels.filter(l=>l.id===id).length!==1)return [];
 }
 return timings.map(([at,label])=>({at:Math.round((at-start)*100)/100,highlight:label===null?null:visual.labels.findIndex(l=>l.id===label),view:'diagram'}));
}
export const t28StageClockFits=(duration,edited)=> !edited&&Number.isFinite(duration)&&Math.abs(duration-t28StageScope.sourceSeconds)<=.15;
export function reviewedT28StagePlayback(row, cue, duration, edited, source) {
 return source===t28StageScope.source&&(row?.id===t28StageScope.beat||isExtraT28Occurrence(source,row?.id))&&!t28StageClockFits(duration,edited) ? {...cue,highlight:null} : cue;
}
