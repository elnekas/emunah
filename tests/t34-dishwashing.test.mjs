import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {compileRecordingFilm,getRecordingFilm,recordingVisualAt,validateRecordingFilm} from '../src/lib/recording-first.js';
import {combineReviewedPrefix,intervalAt,navigationFor,sourceIntervals,sourceWatchCoverageLabel} from '../src/lib/source-watch.js';
import {citationsForRecording} from '../src/lib/torah-citations.js';
const s=JSON.parse(read(new URL('../data/ledger/lessons.json',import.meta.url),'utf8')).find(x=>x.lesson_key==='S02');
for(const lang of ['en','es'])s['article_markdown_'+lang]=read(new URL('../data/lessons/S02_'+lang+'.md',import.meta.url),'utf8');
const lessons=new Map([['S02',s]]);
const key='T34',film=getRecordingFilm(key), old=sourceIntervals(key,lessons);
const raw=compileRecordingFilm(film,lessons);
const play=(ids=film.refinedLedgerBeatIds)=>combineReviewedPrefix(raw,old,film.reviewedThrough,film.reviewedBeatIds,ids);

test('T34 dishwashing illustrates pace without replacing the finish-the-job excerpt',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:3,gaps:0,pending:4,noninstructional:0});
  const before=play(['T34-B02','T34-B04']), after=play();
  assert.equal(film.reviewedThrough,0);
  assert.equal(sourceWatchCoverageLabel(film,true,'en'),'Selected passages visualized');
  const affected=intervalAt(before,453);
  assert.deepEqual([affected.start,affected.end,affected.key,affected.ordinal,affected.type],[386.39,461.73,'S02',2,'ledger']);
  const outside=r=>r.end<=affected.start||r.start>=affected.end;
  assert.deepEqual(after.filter(outside),before.filter(outside));
  assert.deepEqual(after.filter(r=>r.type==='passage'),old.filter(r=>r.type==='passage'));
  const ending=intervalAt(after,462.66);
  assert.deepEqual([ending.start,ending.end,ending.ordinal,ending.type],[461.73,505.57,2,'passage']);
  for(const [at,start,end] of [[435.15,386.39,435.16],[456.84,456.84,461.73]]) {
    const r=intervalAt(after,at);
    assert.deepEqual([r.start,r.end,r.type,r.scene.clip.duration_seconds],[start,end,'ledger',end-start]);
    assert.deepEqual(r.scene.figure,affected.scene.figure);
  }
  const scene=intervalAt(after,452);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.scene.explanatory.id],
    ['T34-B06',435.16,456.84,'S02','T34-DISHWASHING']);
  for(const [at,id] of [[436,'wash'],[449,'clean'],[454,'pace'],[449,'clean'],[436,'wash']]){
    const cue=recordingVisualAt(scene,at-scene.start);
    assert.equal(cue.view,'diagram');assert.equal(scene.scene.explanatory.labels[cue.highlight].id,id);
  }
  assert.equal(navigationFor(after,449).previous.start,435.16);
  assert.equal(navigationFor(after,449).next.start,456.84);
  assert.ok(scene.scene.explanatory.labels.every(p=>p.detail.en&&p.detail.es));
  assert.equal(citationsForRecording(key).filter(c=>c.at>=435.16&&c.at<456.84).length,0);
  for(const lang of ['en','es']) assert.notEqual(buildWatchScenes(s,lang)[1].explanatory?.id,'T34-DISHWASHING');
});
