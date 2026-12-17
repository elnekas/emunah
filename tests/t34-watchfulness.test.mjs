import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {compileRecordingFilm, getRecordingFilm, recordingVisualAt, validateRecordingFilm} from '../src/lib/recording-first.js';
import {combineReviewedPrefix, intervalAt, navigationFor, sourceIntervals, sourceWatchCoverageLabel} from '../src/lib/source-watch.js';
import {sourceEditPlayback} from '../src/data/source-edit-playback.js';
const json = JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url),'utf8'));
const s = json.find(x=>x.lesson_key==='S02');
for (const lang of ['en','es']) s['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/S02_'+lang+'.md',import.meta.url),'utf8');
const lessons = new Map([['S02',s]]);
const key='T34', film=getRecordingFilm(key), old=sourceIntervals(key,lessons);
const rows=compileRecordingFilm(film,lessons);
const combine=(exact,broad,ids)=>combineReviewedPrefix(exact,broad,film.reviewedThrough,film.reviewedBeatIds,ids);
test('T34 retains existing passages and splits only the broad range around a bilingual opening diagram',()=>{
  assert.equal(sourceEditPlayback[key],undefined);
  assert.equal(film.duration,2691.733333);
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  const play=combine(rows,old,film.refinedLedgerBeatIds);
  assert.equal(play.length,old.length+2);
  assert.deepEqual(play.filter(r=>r.type==='passage'),old.filter(r=>r.type==='passage'));
  const neighbor=intervalAt(old,231);
  assert.deepEqual([neighbor.start,neighbor.end,neighbor.type],[102.72,316.27,'ledger']);
  const unaffected=r=>r.end<=neighbor.start||r.start>=neighbor.end;
  assert.deepEqual(play.filter(unaffected),old.filter(unaffected));
  for(const [at,start,end] of [[224.8,102.72,227.32],[247.16,247.16,316.27]]) {
    const r=intervalAt(play,at);
    assert.deepEqual([r.start,r.end,r.type,r.scene.clip.duration_seconds],[start,end,'ledger',end-start]);
    assert.deepEqual(r.scene.figure,neighbor.scene.figure);
  }
  const r=intervalAt(play,240);
  assert.deepEqual([r.start,r.end,r.key,r.scene.explanatory.id],[227.32,247.16,'S02','T34-DIRECTION-AND-STEP']);
  for(const [at,pin] of [[229,'check'],[239,'act'],[245,'act'],[232,'check']]) {
    const cue=recordingVisualAt(r,at-r.start);
    assert.equal(cue.view,'diagram');
    assert.equal(r.scene.explanatory.labels[cue.highlight].id,pin);
  }
  assert.equal(navigationFor(play,240).previous.start,227.32);
  assert.equal(navigationFor(play,240).next.start,247.16);
  assert.ok(r.scene.explanatory.labels.every(p=>p.detail.en && p.detail.es));
  for (const lang of ['en','es']) assert.notEqual(buildWatchScenes(s,lang)[0].explanatory?.id,'T34-DIRECTION-AND-STEP');
});
test('an exact excerpt, another lesson or unmapped selection cannot be refined as ledger fallback',()=>{
  const targeted=rows.find(r=>r.id==='T34-B02');
  for (const row of [
    {...targeted,start:51,end:60},
    {...targeted,start:85,end:106},
    {...targeted,key:'S03'},
    {...targeted,language:'es'},
    {...targeted,type:'unreviewed'}
  ]) assert.deepEqual(combine([row],old,[row.id]),old);
  assert.deepEqual(combine(rows,old),old);
});

test('launcher describes an isolated T34 scene as partial, never as a reviewed opening',()=>{
  assert.equal(film.reviewedThrough,0);
  assert.equal(sourceWatchCoverageLabel(film,true,'en'),'Selected passages visualized');
  assert.equal(sourceWatchCoverageLabel(film,false,'es'),'Escenas parciales');
  assert.equal(sourceWatchCoverageLabel(getRecordingFilm('EMU-L26-R040'),true,'en'),'Opening reviewed; selected scenes thereafter');
  assert.equal(sourceWatchCoverageLabel({sourceKey:'full-film'},true,'es'),'Narración y visuales en orden original');
  assert.equal(sourceWatchCoverageLabel(null,true,'en'),'Selected passages visualized');
  assert.equal(sourceWatchCoverageLabel(null,false,'es'),'Con mapa de la clase');
});
