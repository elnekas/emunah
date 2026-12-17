import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {getRecordingFilm,compileRecordingFilm,validateRecordingFilm,recordingVisualAt,filmsForLesson} from '../src/lib/recording-first.js';
import {sourceIntervals,intervalAt,combineReviewedPrefix,navigationFor,sourceWatchCoverageLabel} from '../src/lib/source-watch.js';
import {recordingImportedVisual,importedRecordingCues} from '../src/data/imported-recording-cues.js';
import {sourceEditPlayback} from '../src/data/source-edit-playback.js';
import {citationsForRecording} from '../src/lib/torah-citations.js';
const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).map(l=>{
  for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');
  return [l.lesson_key,l];
}));
const key='EMU-L26-R044',id=key+'-B02',film=getRecordingFilm(key),prior=sourceIntervals(key,lessons);
const compiled=combineReviewedPrefix(compileRecordingFilm(film,lessons),prior,film.reviewedThrough,film.reviewedBeatIds);
const beat=intervalAt(compiled,1500);
test('R044 adds only one English classroom comparison and does not change any earlier topic or audio',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2430.570667);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
  assert.equal(sourceWatchCoverageLabel(film,true,'en'),'Selected passages visualized');
  assert.equal(prior.length,5);assert.equal(compiled.length,6);assert.deepEqual(compiled.filter(r=>r.id!==id),prior);
  assert.equal(intervalAt(compiled,1480.44),null);assert.equal(intervalAt(compiled,1521.66),null);
  assert.deepEqual([beat.id,beat.start,beat.end,beat.key,beat.language,beat.type],[id,1480.45,1521.66,'A07','en','mapped']);
  assert.deepEqual(filmsForLesson('A07').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['en',7,'Defining the Realm of the Nonphysical']]);
  assert.equal(navigationFor(compiled,1500).previous.start,1480.45);assert.equal(navigationFor(compiled,1500).next.start,2024.66);
  assert.ok(!citationsForRecording(key).some(c=>c.at>=1480.45&&c.at<1521.66));
});
test('R044 uses the new diagram precisely on the original class clock; neither full lesson is altered',()=>{
  const v=beat.scene.explanatory;assert.equal(v.id,'R044-RATIO-AND-AFFECTION');
  const original=buildWatchScenes(lessons.get('A07'),'en')[6].explanatory;
  for(const lng of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A07'),lng)[6].explanatory.id,'A07-S07-D01');
  assert.equal(recordingImportedVisual(original,key,id),v);assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);
  assert.equal(recordingImportedVisual({id:'A07-S06-D01'},key,id),null);assert.equal(recordingImportedVisual(original,'EMU-L26-R050',id),null);
  assert.deepEqual(importedRecordingCues(v,'EMU-L26-R050',id,1480.45,1521.66),[]);
  assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es));
  for(const [at,label] of [[1480.45,'unit'],[1498.1,'unit'],[1498.35,'bonds'],[1514.0,'bonds'],[1514.33,'ratio'],[1521.65,'ratio'],[1500,'bonds'],[1490,'unit']]){
    const cue=recordingVisualAt(beat,at-beat.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,label);
  }
});
