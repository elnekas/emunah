import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {compileRecordingFilm,getRecordingFilm,recordingVisualAt,validateRecordingFilm} from '../src/lib/recording-first.js';
import {combineReviewedPrefix,intervalAt,navigationFor,sourceIntervals} from '../src/lib/source-watch.js';
import {citationsForRecording,citationsForLesson} from '../src/lib/torah-citations.js';
const list=JSON.parse(read(new URL('../data/ledger/lessons.json',import.meta.url),'utf8'));
const s=list.find(x=>x.lesson_key==='S02');
for(const lang of ['en','es'])s['article_markdown_'+lang]=read(new URL('../data/lessons/S02_'+lang+'.md',import.meta.url),'utf8');
const lessons=new Map([['S02',s]]);
const key='T34',film=getRecordingFilm(key), old=sourceIntervals(key,lessons);
const raw=compileRecordingFilm(film,lessons);
const play=(ids=film.refinedLedgerBeatIds)=>combineReviewedPrefix(raw,old,film.reviewedThrough,film.reviewedBeatIds,ids);

test('the T34 safeguards scene refines only one broad row on its original audio clock',()=>{
  assert.equal(film.duration,2691.733333);
  assert.equal(film.reviewedThrough,0);
  const audit=validateRecordingFilm(film);
  assert.deepEqual(audit,{ok:true,errors:[],mapped:2,gaps:0,pending:3,noninstructional:0});
  const baseline=play(['T34-B02']), all=play(), replaced=intervalAt(baseline,2330);
  assert.deepEqual([replaced.start,replaced.end,replaced.type],[2260.18,2404.72,'ledger']);
  const outside=r=>r.end<=replaced.start||r.start>=replaced.end;
  assert.deepEqual(all.filter(outside),baseline.filter(outside));
  assert.deepEqual(all.filter(r=>r.type==='passage'),old.filter(r=>r.type==='passage'));
  for(const [at,start,end] of [[2308.97,2260.18,2308.98],[2371.71,2371.71,2404.72]]){
    const r=intervalAt(all,at);
    assert.deepEqual([r.start,r.end,r.type,r.scene.clip.duration_seconds],[start,end,'ledger',end-start]);
    assert.deepEqual(r.scene.figure,replaced.scene.figure);
  }
  const scene=intervalAt(all,2330);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.scene.explanatory.id],['T34-B04',2308.98,2371.71,'S02','en','T34-SAFEGUARDS']);
  for(const [at,id] of [[2313,'protection'],[2328,'layers'],[2348,'study'],[2329,'layers']]){
    const cue=recordingVisualAt(scene,at-scene.start);
    assert.equal(cue.view,'diagram');
    assert.equal(scene.scene.explanatory.labels[cue.highlight]?.id,id);
  }
  assert.equal(navigationFor(all,2348).previous.start,2308.98);
  assert.equal(navigationFor(all,2348).next.start,2371.71);
  for(const lang of ['en','es'])assert.notEqual(buildWatchScenes(s,lang)[5].explanatory?.id,'T34-SAFEGUARDS');
  assert.ok(scene.scene.explanatory.labels.every(p=>p.detail.en && p.detail.es));
});

test('the two Hebrew sources are exact, bilingual and jump on the recording clock only',()=>{
  const citations=citationsForRecording(key);
  const a=citations.find(c=>c.id==='t34-mesillat-9-13'), b=citations.find(c=>c.id==='t34-mesillat-9-16');
  assert.deepEqual([a.at,b.at],[2311.86,2327.21]);
  assert.deepEqual([a.url,b.url],['https://www.sefaria.org/Mesillat_Yesharim.9.13','https://www.sefaria.org/Mesillat_Yesharim.9.16']);
  for(const c of [a,b]){
    assert.ok(c.he&&c.en&&c.es&&!c.parallel);
    assert.ok(c.notes.en&&c.notes.es);
    assert.equal(intervalAt(play(),c.at).id,'T34-B04');
  }
  assert.ok(!citationsForLesson('S02').some(c=>c.id.startsWith('t34-mesillat-')));
});
