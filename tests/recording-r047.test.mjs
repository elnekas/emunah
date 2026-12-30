import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { r047Film as film,r047ApprovedVisualPaths as paths,r047MediaClockMatches as clock,r047NavigableTime as navigable,r047VisualPackage as pack } from '../src/data/recording-r047.js';
import { compileRecordingFilm,validateRecordingFilm,filmsForLesson,verifiedApplicationOccurrences } from '../src/lib/recording-first.js';
import { getRecordingFilm } from '../src/lib/recording-first.js';
import { sourceEditPlayback } from '../src/data/source-edit-playback.js';
import { classMeta,linkedLessons } from '../src/data/source-library.js';
import { isOriginalClockEditorialPreview,sourceWatchCoverageLabel,intervalAt,navigationFor } from '../src/lib/source-watch.js';
import { citationsForRecording } from '../src/lib/torah-citations.js';
const key='EMU-L26-R047';
const input=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const keys=[...new Set(film.beats.map(b=>b.lesson).filter(Boolean))];
const lessons=new Map(keys.map(k=>[k,{lesson_key:k,article_markdown_en:input('data/lessons/'+k+'_en.md')}]));
const rows=compileRecordingFilm(film,lessons);
test('R047 is the existing English original, not a new class or an edited recording',()=>{
 assert.equal(getRecordingFilm(key),film);assert.equal(film.sourceKey,key);assert.equal(film.language,'en');
 assert.equal(film.duration,2632.725333);assert.equal(film.reviewedThrough,undefined);
 assert.equal(Object.hasOwn(sourceEditPlayback,key),false);assert.equal(classMeta(key).seconds,2633);assert.deepEqual(classMeta(key).exact,[]);
 assert.equal(classMeta(key).title,'Daat, emunah, and the limits of sensory evidence');assert(keys.every(k=>linkedLessons(key).includes(k)));
 assert(validateRecordingFilm(film).ok);assert(isOriginalClockEditorialPreview(film));assert.match(sourceWatchCoverageLabel(film,true,'en'),/approximate timings/);
 for(const t of [film.duration,2632.6,2632.9])assert(clock(t));for(const t of [0,NaN,Infinity,2632.4,2633,2634])assert(!clock(t));
 let t=0;for(const r of rows){assert.equal(r.start,t);assert(r.end>t);assert.equal(r.fullClassOnly,true);t=r.end;}assert.equal(t,film.duration);
});
test('R047 compiles each credited row to its single approved pre-existing asset and no standalone clip',()=>{
 assert.equal(rows.length,film.beats.length);assert(Object.keys(paths).length>0);
 for(const [i,r] of rows.entries()){
  const b=film.beats[i];assert.equal(r.id,b.id);assert.equal(r.scene.heading,b.title);assert.equal(r.type,b.status);assert.equal(r.scene.body,'');assert.deepEqual(r.scene.cues,[]);
  assert.equal(r.scene.explanatory?.url||r.scene.image?.url,paths[r.id]);
  if(paths[r.id]){assert.equal(r.key,b.lesson);assert.equal(r.concept,b.concept);assert.equal(r.navigationHold,false);}
  else {assert.equal(r.key,key);assert.equal(r.application,null);assert(!r.scene.explanatory&&!r.scene.image);}
 }
 for(const k of keys)assert(!filmsForLesson(k).some(r=>r.source===key));
 for(const b of film.beats.filter(b=>b.lesson))assert.deepEqual(verifiedApplicationOccurrences({concept:b.concept,additionalOccurrences:[{source:key,beat:b.id,time:b.start}]}),[]);
});
test('R047 rejects foreign source, wrong language, changed row or canonical parent and does not infer art from titles',()=>{
 const b=film.beats.find(b=>paths[b.id]);const c={heading:b.canonicalHeading};
 assert(pack(film,b,c).matched);
 for(const [f,v,h,l] of [
  [{...film,sourceKey:'OTHER'},b,c],[{...film,duration:1},b,c],[{...film,alignmentStatus:'exact'},b,c],[{...film,language:'es'},b,c],
  [film,b,c,'es'],[film,b,null],[film,b,{heading:c.heading.toUpperCase()}],[film,{...b,id:'R046.P01'},c],
  [film,{...b,concept:'invented'},c],[film,{...b,start:b.start+.01},c],[film,{...b,fullClassOnly:false},c],
  [film,{...b,end:b.end-.01},c],[film,{...b,title:'unapproved title'},c],[film,{...b,navigationHold:!b.navigationHold},c],
 ]){
  const p=pack(f,v,h,l);assert.equal(p.matched,false);assert.equal(p.navigationHold,true);assert.equal(p.approvedTitle,'Passage under review');
  assert(!p.image&&!p.figure&&!p.explanatory&&!p.diagram&&!p.application);
 }
 assert(compileRecordingFilm(film,new Map()).every(r=>r.type==='unreviewed'&&!r.scene.image&&!r.scene.explanatory));
});
test('R047 navigation and native timing reject wrong duration and suppress opaque holds',()=>{
 for(const r of rows.filter(r=>r.navigationHold)){
  assert.equal(r.type,'unreviewed');assert(!r.scene.image&&!r.scene.explanatory);assert.equal(intervalAt(rows,r.start+.001).id,r.id);
  assert(!navigationFor(rows,r.start-.01).next?.navigationHold);assert(!navigationFor(rows,r.start+1).previous?.navigationHold);
 }
 const jsx=input('src/components/home/SourceWatch.jsx');
 assert(jsx.includes("if(sourceKey==='EMU-L26-R047')return (filmAudit?.ok&&!isEdited&&r047MediaClockMatches(duration))?original:[];"));
 assert(jsx.includes("sourceKey==='EMU-L26-R047'&&(isEdited||!r047MediaClockMatches(total))"));
 assert(jsx.includes("sourceKey==='EMU-L26-R047'&&(isEdited||!r047MediaClockMatches(duration)||!r047NavigableTime(value)))return false"));
 assert(jsx.includes("ready={valid&&(sourceKey!=='EMU-L26-R047'||(!isEdited&&r047MediaClockMatches(duration)))}"));
 assert(jsx.includes('row.navigationHold ? []')&&jsx.includes('if (row.navigationHold) return null'));
});
test('R047 glossary paths select navigable original times; Ramchal’s opening citation stays in its proper chapter',()=>{
 const lex=JSON.parse(input('public/torah-lexicon/entries.json'));
 const relevant=lex.flatMap(t=>t.links.filter(l=>l.href.includes('source='+key+'&t=')));
 assert(relevant.length>0);for(const l of relevant){
  assert.equal(l.type,'recording');const url=new URL(l.href,'https://example.org');assert.equal(url.searchParams.get('view'),'sources');assert.equal(url.searchParams.get('source'),key);
  const r=intervalAt(rows,+url.searchParams.get('t'));assert(r&&!r.navigationHold);
 }
 const sources=citationsForRecording(key);const ram=sources.find(c=>c.id==='ramchal-derekh-hashem-creator-1');
 assert(ram);assert.equal(ram.at,568.96);assert.match(ram.url,/Derekh_Hashem.*Creator\.1$/i);assert(ram.he&&ram.en&&ram.es);assert(!ram.parallel);
 for(const src of sources.filter(s=>s.at!==undefined)){assert(!intervalAt(rows,src.at)?.navigationHold);assert.equal(typeof src.notes.en,'string');}
});

test('unresolved original-clock gaps never receive a lesson, art, coverage, source seek, or externally linked jump',()=>{
 const gaps=[[33.16,38.52],[66.0,71.97],[178.28,181.89],[426.48,430.12],[512.72,516.22],[1391.08,1394.27],[1423.02,1428.99],[1582.91,1586.43],[1586.79,1591.02],[1635.53,1640.3],[1642.8,1648.12],[1662.96,1668.44],[1807.83,1814.39],[1882.45,1887.18],[1954.93,1959.05],[2091.35,2096.81],[2189.18,2195.42],[2483.25,2494.0],[2576.17,2582.54],[2620.78,2624.56],[2626.52,2632.725333]];
 for(const [start,end] of gaps){
  const all=rows.filter(r=>r.start<end&&start<r.end);assert(all.length>0);
  for(const r of all){assert.equal(r.type,'unreviewed');assert(r.navigationHold);assert.equal(r.scene.heading,'Passage under review');assert(!r.scene.image&&!r.scene.explanatory&&!r.concept&&!r.application);}
  for(const t of [start+.00001,(start+end)/2,end-.00001])assert(!navigable(t));
 }
 const jsx=input('src/components/home/SourceWatch.jsx');assert(jsx.includes("&&Number.isFinite(initialSeek.current)&&!r047NavigableTime(initialSeek.current)"));
 assert(!navigable(-1)&&!navigable(film.duration)&&!navigable(NaN));assert(navigable(film.beats.find(b=>b.status==='mapped').start));
});
