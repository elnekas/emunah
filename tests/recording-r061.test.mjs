import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {r061Film,r061CoreVisual} from '../src/data/recording-r061.js';
import {recordingFilms} from '../src/data/recording-first.js';
import {validateRecordingFilm,compileRecordingFilm,recordingVisualAt,recordingFilmLessons} from '../src/lib/recording-first.js';
import {sourceWatchCoverageLabel} from '../src/lib/source-watch.js';
import {linkedLessons} from '../src/data/source-library.js';
import {lessonLedgerAdditions} from '../src/data/lesson-ledger-additions.js';
import {explanatoryVisual} from '../src/data/explanatory-visuals.js';
import {torahCitations,torahMentions} from '../src/data/torah-citations.js';
const source='EMU-L26-R061',concept='R061.moral-awareness-rings';
const lessons=new Map(['A01','A04'].map(k=>[k,{lesson_key:k,article_markdown_en:readFileSync(new URL('../data/lessons/'+k+'_en.md',import.meta.url),'utf8')}]));
test('full original clock with 3 exact core attachments, 5 application occurrences, 30 pending',()=>{
 assert.equal(recordingFilms[source],r061Film);
 assert.equal(r061Film.duration,2398.570667);
 assert.deepEqual(validateRecordingFilm(r061Film),{ok:true,errors:[],mapped:3,gaps:5,pending:30,noninstructional:0});
 assert.equal(r061Film.beats.length,38);
 for(let i=1;i<38;i++)assert.equal(r061Film.beats[i-1].end,r061Film.beats[i].start);
 assert.deepEqual(new Set(recordingFilmLessons(source)),new Set(['A01','A04','A09']));
 assert.deepEqual(new Set(linkedLessons(source)),new Set(['A01','A04','A09']));
 assert.match(sourceWatchCoverageLabel(r061Film,true,'en'),/approximate/);
 const rows=compileRecordingFilm(r061Film,lessons);
 assert.equal(rows.filter(r=>r.type==='mapped').length,3);
 for(const row of rows.filter(r=>r.type==='mapped'))assert.match(row.scene.explanatory.url,/^\/visuals\/gemini\/A0[14]-S0[457]-D01\.svg$/);
 for(const row of rows.filter(r=>r.type==='unreviewed'))assert(!row.scene.explanatory&&!row.scene.image&&!row.scene.figure);
});
test('exact shared bilingual concentric diagram and original-clock backlink',()=>{
 const item=lessonLedgerAdditions.A01.find(i=>i.concept===concept);
 const row=compileRecordingFilm(r061Film,lessons).find(r=>r.concept===concept);
 const v=explanatoryVisual(concept);
 assert.equal(item.after,6);assert.equal(item.time,2213.42);assert.equal(item.source,source);
 assert.deepEqual(row.application,{lesson:'A01',ordinal:6});
 assert.equal(row.scene.explanatory,v);
 assert.equal(row.start,item.time);assert.equal(row.end,2262.83);
 assert.deepEqual(v.labels.map(x=>x.en),item.en.slice(2));
 assert.deepEqual(v.labels.map(x=>x.es),item.es.slice(2));
 assert.deepEqual(row.scene.cues,[]);assert.equal(recordingVisualAt(row,12).hold,true);
 assert.match(v.url,/r061-moral-awareness-rings-native\.svg/);
 assert.match(readFileSync(new URL('../public'+v.url,import.meta.url),'utf8'),/viewBox="0 0 1600 1000"/);
});
test('wrong time, identity, heading or language cannot claim native source match',()=>{
 const mapped=r061Film.beats.find(x=>x.status==='mapped');
 for(const bad of [{...mapped,start:mapped.start+1},{...mapped,language:'es'},{...mapped,canonicalHeading:'made up'}])assert.equal(r061CoreVisual(r061Film,bad,{}),null);
 assert.equal(r061CoreVisual({...r061Film,language:'es'},mapped,{}),null);
 const wrong={...r061Film,sourceKey:'R061-OTHER'};
 const row=compileRecordingFilm(wrong,lessons).find(r=>r.concept===concept);
 assert.equal(row.type,'unreviewed');assert.equal(row.application,null);assert.equal(row.scene.explanatory,null);
});
test('only two timed source echoes, five related-only references, legacy citation time stays',()=>{
 const ms=torahMentions.filter(m=>m.sourceKey===source);
 assert.equal(ms.length,7);assert.equal(ms.filter(m=>Number.isFinite(m.at)).length,2);
 assert.deepEqual(ms.filter(m=>Number.isFinite(m.at)).map(m=>m.at),[333.25,391.09]);
 assert.equal(ms.filter(m=>m.parallel===true&&!Object.hasOwn(m,'at')).length,5);
 assert(ms.every(m=>torahCitations[m.id]?.he&&torahCitations[m.id]?.url));
 assert(torahMentions.some(m=>m.sourceKey==='EMU-L26-R058'&&m.id==='exodus-20-16-speak'&&m.at===2084.5));
 assert(torahMentions.some(m=>m.sourceKey==='EMU-L26-R058'&&m.id==='makkot-24a-1-first-two'&&m.at===2087.04));
});

test('two distinct applications, five exact occurrence bindings, shared visuals, no fabricated highlights',()=>{
 const rows=compileRecordingFilm(r061Film,lessons);
 for(const [id,lesson,concept] of [['R061.C27','A09','R061.pain-as-warning'],['R061.C29','A09','R061.pain-as-warning'],['R061.C35','A01','R061.moral-awareness-rings'],['R061.C36','A01','R061.moral-awareness-rings'],['R061.C37','A01','R061.moral-awareness-rings']]){
  const b=r061Film.beats.find(b=>b.id===id),r=rows.find(r=>r.id===id);
  assert.equal(r.type,'ledger-gap');assert.deepEqual(r.application,{lesson,ordinal:6});
  assert.equal(r.concept,concept);assert.equal(r.scene.explanatory,explanatoryVisual(concept));
  assert.deepEqual(r.scene.cues,[]);assert(recordingVisualAt(r,1).hold);
  for(const bad of [{...b,language:'es'},{...b,concept:concept==='R061.pain-as-warning'?'R061.moral-awareness-rings':'R061.pain-as-warning'}]){
   const f={...r061Film,beats:r061Film.beats.map(x=>x.id===id?bad:x)};
   const out=compileRecordingFilm(f,lessons).find(x=>x.id===id);
   assert.equal(out.type,'unreviewed');assert.equal(out.application,null);assert.equal(out.scene.explanatory,null);
  }
 }
 const pain=lessonLedgerAdditions.A09.find(i=>i.concept==='R061.pain-as-warning');
 assert.equal(pain.time,1709.7);assert.equal(pain.after,6);
 assert.deepEqual(pain.additionalOccurrences.map(o=>o.beat),['R061.C29']);
 assert.match(pain.en[1],/not a diagnostic rule/);
 assert.match(explanatoryVisual(pain.concept).url,/r061-pain-as-warning-native/);
});
