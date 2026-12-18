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
const key='EMU-L26-R050',id=key+'-B02',film=getRecordingFilm(key),old=sourceIntervals(key,lessons);
const draft=compileRecordingFilm(film,lessons);
const compiled=combineReviewedPrefix(draft,old,film.reviewedThrough,film.reviewedBeatIds);
const scene=intervalAt(compiled,630);
test('R050 adds one verified Spanish passage while preserving all three earlier topic entries',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2619.477333);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
  assert.equal(sourceWatchCoverageLabel(film,true,'es'),'Escenas parciales');
  assert.equal(old.length,3);assert.equal(compiled.length,4);
  assert.deepEqual(compiled.filter(x=>x.id!==id),old);
  assert.equal(intervalAt(compiled,609.81),null);assert.equal(intervalAt(compiled,657.32),null);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,609.82,657.32,'A17','es','mapped']);
  assert.equal(navigationFor(compiled,630).previous.start,609.82);assert.equal(navigationFor(compiled,630).next.start,666.62);
  assert.deepEqual(filmsForLesson('A17').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['es',2,'Neshama, intelecto y la interfaz física']]);
  assert.ok(!citationsForRecording(key).some(c=>c.at>=609.82&&c.at<657.32));
});
test('R050 phone cues follow the recorded analogy and preserve lesson artwork',()=>{
  const v=scene.scene.explanatory;
  assert.equal(v.id,'R050-PHONE-PATTERN');
  const original=buildWatchScenes(lessons.get('A17'),'es')[1].explanatory;
  for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A17'),lang)[1].explanatory?.id,'A17-S02-D01');
  assert.equal(recordingImportedVisual(original,key,id),v);
  assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);
  assert.equal(recordingImportedVisual({id:'A17-S03-D01'},key,id),null);
  assert.equal(recordingImportedVisual(original,'EMU-L26-R051',id),null);
  assert.deepEqual(importedRecordingCues(v,'EMU-L26-R051',id,609.82,657.32),[]);
  assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es&&p.x_pct>0&&p.y_pct>0));
  for(const [at,tag] of [[609.82,'bits'],[620,'bits'],[623.11,'phone'],[635,'phone'],[636.63,'person'],[628,'phone'],[611,'bits']]){
    const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
  }
});
