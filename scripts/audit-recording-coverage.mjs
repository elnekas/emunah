import { existsSync } from 'node:fs';
import { lessonLedgerAdditions } from '../src/data/lesson-ledger-additions.js';
import { conceptVisual } from '../src/data/concept-visuals.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { recentClasses } from '../src/data/source-library.js';
import { compileRecordingFilm, validateRecordingFilm } from '../src/lib/recording-first.js';
import { sourceWatchTiming } from '../src/data/source-watch-timing.js';
const keys = [...Array.from({length:39}, (_,i)=>'T'+String(i+1).padStart(2,'0')), ...recentClasses.map(r=>r.key)];
const homes = new Map();
for (const [lesson, additions] of Object.entries(lessonLedgerAdditions)) {
 for (const item of additions) {
  const bilingual = ['en','es'].every(lang=>item[lang]?.length>=4 && item[lang].every(x=>typeof x==='string' && x.trim()));
  const anchor = recordingFilms[item.source]?.beats.find(b=>b.concept===item.concept && b.start<=item.time && item.time<b.end);
  const home = {lesson,after:item.after,source:item.source,additionalOccurrences:item.additionalOccurrences??[],ready:Boolean(item.reviewedApplication && bilingual && anchor)};
  homes.set(item.concept, [...(homes.get(item.concept) ?? []), home]);
 }
}
const rows = keys.map(source=>{
 const film=recordingFilms[source];
 const excerpts=sourceWatchTiming[source]?.length ?? 0;
 if(!film)return {source,status:'spoken-order review not started',excerpts};
 const audit=validateRecordingFilm(film);
 const compiled=new Map((audit.ok ? compileRecordingFilm(film,new Map()) : []).map(row=>[row.id,row]));
 const placements=film.beats.filter(b=>b.status==='ledger-gap').map(beat=>{
  const options=(homes.get(beat.concept) ?? []).filter(x=>!x.source||x.source===source||
   x.additionalOccurrences.some(o=>o.source===source&&o.beat===beat.id&&beat.start<=o.time&&o.time<beat.end));
  const row=compiled.get(beat.id);
  const art=[row?.scene.explanatory?.url,row?.scene.image?.url,conceptVisual(beat.concept)?.art];
  const exists=art.some(path=>path?.startsWith('/visuals/') && existsSync(new URL('../public'+path,import.meta.url)));
  const home=exists && row?.application ? options.find(x=>x.ready && x.lesson===row.application.lesson && x.after===row.application.ordinal) : null;
  return {beat:beat.id,concept:beat.concept,start:beat.start,end:beat.end,status:home?'reviewed bilingual application':options.length?'draft lesson home':'no lesson home',...(home?{lesson:home.lesson,after:home.after}:{})};
 });
 return {source,status:!audit.ok?'invalid film':'draft film; canonical and visual checks still required',excerpts,
  duration:film.duration,...(Number.isFinite(film.reviewedThrough)?{reviewedThrough:film.reviewedThrough}:{}),mapped:audit.mapped,unreviewed:audit.pending,noninstructional:audit.noninstructional,
  gapOccurrences:audit.gaps,
  reviewedApplicationOccurrences:placements.filter(x=>x.status==='reviewed bilingual application').length,
  draftHomeOccurrences:placements.filter(x=>x.status==='draft lesson home').length,
  noHomeOccurrences:placements.filter(x=>x.status==='no lesson home').length,
  placements,distinctDraftConcepts:[...new Set(film.beats.filter(b=>b.status==='ledger-gap').map(b=>b.concept))],
  errors:audit.errors};
});
const dangling=Object.keys(recordingFilms).filter(source=>!keys.includes(source));
if(dangling.length||rows.some(row=>row.errors?.length))process.exitCode=1;
const result={catalogueRows:keys.length,legacyDuplicateAlias:'T14 is an alternate index for the same audio as T13',
 draftTimelines:rows.filter(r=>r.duration!==undefined).length,partialExcerptSources:rows.filter(r=>r.excerpts>0).length,
 openPlacements:rows.reduce((n,r)=>n+(r.draftHomeOccurrences??0)+(r.noHomeOccurrences??0),0),
 reviewedApplicationOccurrences:rows.reduce((n,r)=>n+(r.reviewedApplicationOccurrences??0),0),
 canonicalCompleteness:'Not established by this check. Verify concept → published section, article visuals, attribution, edition and full new-source inventory independently.',
 newlyLocatedRecordings:'Tracked in the private intake inventory. This public-catalogue audit deliberately excludes them until course relevance, duplicates, transcript timing and publication clearance are reviewed.',
 dangling,rows};
if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2));
else{
 console.log(`${result.draftTimelines}/${result.catalogueRows} catalogue rows have a source-order timeline draft; ${result.partialExcerptSources} have selected exact excerpt evidence.`);
 for(const row of rows.filter(r=>r.duration!==undefined))console.log(row.source,row.reviewedThrough?`reviewed through ${row.reviewedThrough}s;`:'',`${row.mapped} mapped, ${row.reviewedApplicationOccurrences} in reviewed applications, ${row.draftHomeOccurrences} draft homes, ${row.noHomeOccurrences} without lesson home, ${row.unreviewed} unreviewed, ${row.noninstructional} interludes`);
 console.log(result.canonicalCompleteness);
}
