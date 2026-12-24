import { conceptVisual } from '../data/concept-visuals.js';
import { lessonLedgerAdditions } from '../data/lesson-ledger-additions.js';
import { recordingFilms } from '../data/recording-first.js';
import { buildWatchScenes } from './lesson-watch.js';

import { explanatoryVisual, explanatoryCues } from '../data/explanatory-visuals.js';
import { recordingImportedVisual } from '../data/imported-recording-cues.js';
import { r041VisualPackage } from '../data/recording-r041.js';
import { r045VisualPackage,isR045Occurrence } from '../data/recording-r045.js';
import { r046VisualPackage } from '../data/recording-r046.js';
import { r047VisualPackage } from '../data/recording-r047.js';
import { r061CoreVisual } from '../data/recording-r061.js';

import { R060,isR060Scoped,r060Audit,r060Scene } from '../data/recording-r060.js';
const kinds = new Set(['chain','group','levels','facets','contrast','analogy','hierarchy','branch']);
const teaching = new Set(['mapped','ledger-gap']);
const artwork = {'prayer-paths':'/visuals/recording-43-paths.svg','face-in-water':'/visuals/recording-22-water.svg','mishkan-workshop':'/visuals/recording-54-workshop.svg','chanukah-oil':'/visuals/recording-56-oil.svg','chanukah-calendar':'/visuals/recording-56-calendar.svg'};
const statuses = new Set([...teaching,'noninstructional','unreviewed']);
const eps = .055;
export const verifiedApplicationOccurrences = item => (item.additionalOccurrences??[]).filter(o=>o.source!==R060&&o.source!=='EMU-L26-R047'&&o.source!=='EMU-L26-R046'&&(o.source!=='EMU-L26-R045'||isR045Occurrence(o,item.concept)&&!o.fullClassOnly)&&recordingFilms[o.source]?.beats.some(b=>b.id===o.beat&&b.concept===item.concept&&b.start<=o.time&&o.time<b.end));
const reviewedApplications = new Map(Object.entries(lessonLedgerAdditions).flatMap(([lesson,items]) =>
  items.filter(item=>item.reviewedApplication && item.source).flatMap(item=>[
    [item.source+':'+item.concept, {lesson,ordinal:item.after}],
    ...verifiedApplicationOccurrences(item)
      .map(o=>[o.beat+':'+item.concept,{lesson,ordinal:item.after}]),
  ])
));
const localized = (lang,en,es) => lang==='es' ? es : en;
const clean = x => typeof x==='string' ? x.trim() : '';
export const headingToken = s => clean(s).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
export const getRecordingFilm = key => recordingFilms[key] || null;
export const recordingFilmLessons = key => [...new Set((getRecordingFilm(key)?.beats || []).flatMap(b=>[b.lesson,...(b.visualCues||[]).map(c=>c.lesson)].filter(Boolean)))];

function checkFigure(labels) {
  return Array.isArray(labels) && labels.length>=2 && labels.length<=5 &&
    labels.every(x=>clean(typeof x==='string'?x:x?.primary).length>=2);
}
function asFigure(type, labels, columns) {
  if (!checkFigure(labels)) return null;
  const kind=type==='hierarchy' ? 'levels' : type==='branch' ? 'facets' : kinds.has(type) ? type : 'group';
  return {kind,columns,steps:labels.map(x=>typeof x==='string'?{primary:clean(x)}:{primary:clean(x.primary),secondary:clean(x.secondary)})};
}
const canDraw = beat => checkFigure(beat.labels) || (/^[AS]\d\d$/.test(beat.lesson || '') && Number.isInteger(beat.ordinal) && beat.ordinal>=1 && !!clean(beat.canonicalHeading));

export function validateRecordingFilm(recording) {
  if(isR060Scoped(recording))return r060Audit(recording);
  const errors=[];
  if (!recording || !['en','es'].includes(recording.language) || !Number.isFinite(recording.duration) || recording.duration<=0 || !Array.isArray(recording.beats) || !recording.beats.length)
    return { ok:false, errors:['Invalid recording shape.'], mapped:0, gaps:0, pending:0, noninstructional:0 };
  let cursor=0;
  const ids=new Set();
  const counts={mapped:0,'ledger-gap':0,unreviewed:0,noninstructional:0};
  for (const beat of recording.beats) {
    const {start,end,id,status}=beat;
    const where=clean(id) || String(start);
    if (!clean(id) || ids.has(id)) errors.push(where+': each beat needs a stable unique ID.');
    ids.add(id);
    if (!Number.isFinite(start)||!Number.isFinite(end)||end<=start||Math.abs(start-cursor)>eps) errors.push(where+': beats must be contiguous and strictly ordered.');
    if (!statuses.has(status)) errors.push(where+': unknown review status.');
    if (!clean(beat.title)) errors.push(where+': missing title.');
    if (status==='mapped' && (!/^[AS]\d\d$/.test(beat.lesson || '')||!Number.isInteger(beat.ordinal)||beat.ordinal<1||!clean(beat.canonicalHeading)||!clean(beat.concept))) errors.push(where+': a mapped beat needs an exact canonical section and concept key.');
    if (status==='ledger-gap' && (!clean(beat.concept)||!checkFigure(beat.labels))) errors.push(where+': a new ledger candidate needs a concept key and its own visual.');
    if (teaching.has(status)&&!canDraw(beat)) errors.push(where+': no matching artwork or authored figure.');
    if (Array.isArray(beat.visualCues)) {
      let last=-1;
      for(const cue of beat.visualCues){
        if (!Number.isFinite(cue.at)||cue.at<=last||cue.at<0||cue.at>=end-start) errors.push(where+': visual cue outside its beat or out of order.');
        if (cue.highlight!=null && (!Number.isInteger(cue.highlight)||cue.highlight<0||(checkFigure(beat.labels)&&cue.highlight>=beat.labels.length))) errors.push(where+': invalid diagram step to highlight.');
        if (cue.view && !['art','diagram'].includes(cue.view)) errors.push(where+': invalid visual display.');
        last=cue.at;
      }
    }
    if (statuses.has(status)) counts[status]++;
    cursor=end;
  }
  if (Math.abs(cursor-recording.duration)>eps) errors.push('Last beat does not end with the original recording.');
  return {ok:!errors.length,errors,mapped:counts.mapped,gaps:counts['ledger-gap'],pending:counts.unreviewed,noninstructional:counts.noninstructional};
}

function canonicalFor(beat, lang, lessons, cache) {
  if (!beat.lesson || !beat.ordinal || !beat.canonicalHeading) return null;
  const lesson=lessons.get(beat.lesson);
  if (!lesson) return null;
  const k=beat.lesson+'@'+lang;
  if (!cache.has(k)) cache.set(k,buildWatchScenes(lesson,lang));
  const options=cache.get(k);
  const upcoming=options[beat.ordinal-1];
  return headingToken(upcoming?.heading)===headingToken(beat.canonicalHeading) ? upcoming : null;
}

const r061ApplicationWindows = Object.freeze({
  'R061.C27':['R061.pain-as-warning',1709.70,1803.85],
  'R061.C29':['R061.pain-as-warning',1867.84,1897.37],
  'R061.C35':['R061.moral-awareness-rings',2213.42,2262.83],
  'R061.C36':['R061.moral-awareness-rings',2262.83,2346.43],
  'R061.C37':['R061.moral-awareness-rings',2346.43,2385.94],
});
const r061ApplicationConcepts=new Set(Object.values(r061ApplicationWindows).map(x=>x[0]));
function isR061ApplicationWindow(recording,b,language) {
 const w=r061ApplicationWindows[b.id];
 return recording.sourceKey==='EMU-L26-R061'&&recording.language==='en'&&language==='en'&&b.status==='ledger-gap'&&w&&b.concept===w[0]&&b.start===w[1]&&b.end===w[2];
}

export function compileRecordingFilm(recording, lessons, displayLanguage='en') {
  if (!validateRecordingFilm(recording).ok) return null;
  const cache=new Map();
  if(recording.sourceKey===R060){
    const getHeading=(key,n,lang)=>{
      const lesson=lessons.get(key);if(!lesson)return null;
      const k=key+'@'+lang;if(!cache.has(k))cache.set(k,buildWatchScenes(lesson,lang));
      return cache.get(k)[n-1]?.heading;
    };
    return recording.beats.map(b=>r060Scene(b,getHeading,displayLanguage));
  }
  return recording.beats.map(b=>{
    const language=b.language || recording.language;
    const canonical=canonicalFor(b,language,lessons,cache);
    // Approved whole-class R047 scenes only. Never borrow legacy hints or create clips.
    const r047=r047VisualPackage(recording,b,canonical,language);
    if(r047){
      const {matched,application,navigationHold,fullClassOnly,approvedTitle,...visual}=r047;
      return {id:b.id,start:b.start,end:b.end,key:matched?b.lesson:recording.sourceKey,language,type:matched?b.status:'unreviewed',isFilm:true,concept:matched?b.concept:undefined,application,navigationHold,fullClassOnly,
        scene:{heading:approvedTitle,body:'',...visual,clip:{duration_seconds:b.end-b.start}}};
    }
    // R046 reuses two existing applications; never pass them through the R045-only guard.
    const r046=r046VisualPackage(recording,b,canonical,language);
    if(r046){
      const {matched,application,navigationHold,fullClassOnly,approvedTitle,...visual}=r046;
      return {id:b.id,start:b.start,end:b.end,key:matched?b.lesson:recording.sourceKey,language,type:matched?b.status:'unreviewed',isFilm:true,concept:matched?b.concept:undefined,application,navigationHold,fullClassOnly,
        scene:{heading:approvedTitle,body:'',...visual,clip:{duration_seconds:b.end-b.start}}};
    }
    const r045=r045VisualPackage(recording,b,canonical,language);
    if (r045) {
      const {matched,navigationHold,fullClassOnly,approvedTitle,...visual}=r045;
      // Application destination is the exact verified canonical parent; no new excerpt.
      const application=matched && b.status==='ledger-gap' ? reviewedApplications.get(b.id+':'+b.concept) || reviewedApplications.get(recording.sourceKey+':'+b.concept) || null : null;
      const valid=matched&&(b.status!=='ledger-gap'||application?.lesson===b.lesson&&application?.ordinal===b.ordinal);
      const type=valid?b.status:'unreviewed';
      const title=valid?approvedTitle:!navigationHold&&teaching.has(b.status)?localized(language,'Visual match still under review','Correspondencia visual en revisión'):approvedTitle;
      return {id:b.id,start:b.start,end:b.end,key:valid?b.lesson:recording.sourceKey,language,type,isFilm:true,concept:valid?b.concept:undefined,application:valid?application:null,navigationHold,fullClassOnly,
        scene:{heading:title,body:'',...(valid?visual:{image:null,figure:null,diagram:null,explanatory:null,cues:[]}),clip:{duration_seconds:b.end-b.start}}};
    }

    // Explicitly scoped R041 visual selection, including intentional art-only scenes.
    // Failed matches never silently fall back to an unrelated canonical diagram.
    const r041=r041VisualPackage(recording,b,canonical);
    if (r041) {
      const {matched,...visual}=r041;
      const missing=b.status==='mapped'&&!matched;
      const type=missing?'unreviewed':b.status;
      const title=missing?'Correspondencia visual en revisión':b.title;
      return {id:b.id,start:b.start,end:b.end,key:matched?b.lesson:recording.sourceKey,language,type,isFilm:true,concept:b.concept,application:null,
        scene:{heading:title,body:'',...visual,note:missing?undefined:b.note,clip:{duration_seconds:b.end-b.start}}};
    }


    if(r061ApplicationConcepts.has(b.concept)&&!isR061ApplicationWindow(recording,b,language)) {
      return {id:b.id,start:b.start,end:b.end,key:recording.sourceKey,language,type:'unreviewed',isFilm:true,concept:b.concept,application:null,
        scene:{heading:localized(language,'Visual match still under review','Correspondencia visual en revisión'),body:'',image:null,figure:null,diagram:null,explanatory:null,cues:[],clip:{duration_seconds:b.end-b.start}}};
    }
    const r061=r061CoreVisual(recording,b,canonical);
    if(r061!==undefined){
      const type=r061?'mapped':'unreviewed';
      return {id:b.id,start:b.start,end:b.end,key:r061?b.lesson:recording.sourceKey,language,type,isFilm:true,concept:b.concept,application:null,
        scene:{heading:r061?b.title:localized(language,'Visual match still under review','Correspondencia visual en revisión'),body:'',image:null,figure:null,diagram:null,explanatory:r061,cues:[],clip:{duration_seconds:b.end-b.start}}};
    }
    const custom=asFigure(b.kind,b.labels,b.columns);
    const mapped=b.status==='mapped'&&canonical;
    const missing=b.status==='mapped'&&!canonical;
    const type=missing ? 'unreviewed' : b.status;
    const title=missing ? localized(language,'Visual match still under review','Correspondencia visual en revisión') : b.title;
    const figure=teaching.has(type) ? custom || canonical?.figure : null;
    const diagram=teaching.has(type) ? canonical?.diagram : null;
    const referencedArt=typeof b.artwork==='string' && Object.hasOwn(artwork,b.artwork) ? artwork[b.artwork] : undefined;
    const asset=referencedArt || conceptVisual(b.concept)?.art;
    const authoredArt=teaching.has(type)&&asset ? {url:asset,alt:b.artAlt || ''} : null;
    const image=authoredArt || (mapped ? canonical.image : null);
    const duration=b.end-b.start;
    const isMapped=Boolean(mapped);
    const r061Application=r061ApplicationConcepts.has(b.concept);
    const r061Scope=isR061ApplicationWindow(recording,b,language);
    const contextual=teaching.has(type)&&(!r061Application||r061Scope) ? explanatoryVisual(b.concept) : null;
    const canonicalExplainer=isMapped ? canonical?.explanatory : null;
    const sourceExplainer=recordingImportedVisual(canonicalExplainer,recording.sourceKey,b.id);
    // Replace the earlier generic branching art only in this exact opening beat.
    const preferSource=recording.sourceKey==='T17' && b.id==='T17-B01' && b.lesson==='A09' && b.ordinal===6 && language==='es' && b.start===0 && b.end===27.08;
    const explanatory=(preferSource ? sourceExplainer : null) || contextual || sourceExplainer || canonicalExplainer || null;
    const synced=explanatoryCues(explanatory,recording.sourceKey,b.id,b.start,b.end);
    const cues=synced.length ? synced : (b.visualCues||[]).map(c=>{
      if(explanatory?.variant!=='imported') return {...c};
      // New SVG labels use their own anchors. Old highlight indexes do not transfer.
      const next={...c};delete next.highlight;delete next.labels;return next;
    });
    const application = b.status==='ledger-gap' ? reviewedApplications.get(b.id+':'+b.concept) || reviewedApplications.get(recording.sourceKey+':'+b.concept) || null : null;
    return {id:b.id,start:b.start,end:b.end,key:b.lesson || application?.lesson || recording.sourceKey,language,type,isFilm:true,concept:b.concept,application,
      scene:{heading:title,body:'',image,figure,diagram,explanatory,note:missing?undefined:b.note,cues,clip:{duration_seconds:duration}}};
  });
}

// A class scene remains the canonical diagram unless the teacher's own timing says to cut to its artwork.
// Authored highlights are within the single continuous recording, never relative to concatenated excerpts.
export function recordingVisualAt(row, seconds) {
  const {scene,type}=row;
  const hasFigure=!!(scene.explanatory||scene.figure?.steps?.length||scene.diagram?.diagram_json||scene.diagram?.diagram_url);
  const hasArt=!!scene.image?.url;
  const authored=scene.cues?.findLast(c=>c.at<=seconds+.04);
  const natural=hasFigure?'diagram':hasArt?'art':'idea';
  const view=authored?.view==='art'&&!hasArt || authored?.view==='diagram'&&!hasFigure ? natural : authored?.view || natural;
  return {...authored,view,at:authored?.at ?? 0,
    // Keep the entire diagram visible in untimed delivery rather than revealing facts on an invented speech clock.
    note: authored?.note || scene.note, hold:!authored || !teaching.has(type)};
}

export function filmsForLesson(key) {
  return Object.entries(recordingFilms).flatMap(([source,film]) => film.beats
    .filter(b=>b.status==='mapped'&&b.lesson===key&&source!==R060&&source!=='EMU-L26-R047'&&source!=='EMU-L26-R046'&&!(source==='EMU-L26-R045'&&b.fullClassOnly))
    .map(b=>({source,start:b.start,end:b.end,concept:b.concept,ordinal:b.ordinal,language:b.language||film.language,heading:b.canonicalHeading,title:b.title})));
}
