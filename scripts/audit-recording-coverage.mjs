import { recordingFilms } from '../src/data/recording-first.js';
import { recentClasses } from '../src/data/source-library.js';
import { validateRecordingFilm } from '../src/lib/recording-first.js';
import { sourceWatchTiming } from '../src/data/source-watch-timing.js';
const keys = [...Array.from({length:39}, (_,i)=>'T'+String(i+1).padStart(2,'0')), ...recentClasses.map(r=>r.key)];
const rows = keys.map(source=>{
 const film=recordingFilms[source];
 const excerpts=sourceWatchTiming[source]?.length ?? 0;
 if(!film)return {source,status:'spoken-order review not started',excerpts};
 const audit=validateRecordingFilm(film);
 return {source,status:!audit.ok?'invalid film':'draft film; canonical and visual checks still required',excerpts,
  duration:film.duration,mapped:audit.mapped,unreviewed:audit.pending,noninstructional:audit.noninstructional,
  gapOccurrences:audit.gaps,distinctDraftConcepts:[...new Set(film.beats.filter(b=>b.status==='ledger-gap').map(b=>b.concept))],
  errors:audit.errors};
});
const dangling=Object.keys(recordingFilms).filter(source=>!keys.includes(source));
if(dangling.length||rows.some(row=>row.errors?.length))process.exitCode=1;
const result={catalogueRows:keys.length,legacyDuplicateAlias:'T14 is an alternate index for the same audio as T13',
 draftTimelines:rows.filter(r=>r.duration!==undefined).length,partialExcerptSources:rows.filter(r=>r.excerpts>0).length,
 canonicalCompleteness:'Not established by this check. Verify concept → published section, article visuals, attribution, edition and full new-source inventory independently.',
 newlyLocatedRecordings:'Tracked in the private intake inventory. This public-catalogue audit deliberately excludes them until course relevance, duplicates, transcript timing and publication clearance are reviewed.',
 dangling,rows};
if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2));
else{
 console.log(`${result.draftTimelines}/${result.catalogueRows} catalogue rows have a source-order timeline draft; ${result.partialExcerptSources} have selected exact excerpt evidence.`);
 for(const row of rows.filter(r=>r.duration!==undefined))console.log(row.source,`${row.mapped} mapped, ${row.gapOccurrences} pending lesson placements, ${row.unreviewed} unreviewed, ${row.noninstructional} interludes`);
 console.log(result.canonicalCompleteness);
}
