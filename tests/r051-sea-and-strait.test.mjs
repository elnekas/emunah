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
const key='EMU-L26-R051', id=key+'-B02', film=getRecordingFilm(key), old=sourceIntervals(key,lessons);
const compiled=combineReviewedPrefix(compileRecordingFilm(film,lessons),old,film.reviewedThrough,film.reviewedBeatIds);
const scene=intervalAt(compiled,610);
test('R051 adds only the open-sea / strait passage, leaving original topic intervals and playback intact',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2218.154667);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
  assert.equal(sourceWatchCoverageLabel(film,true,'es'),'Escenas parciales');
  assert.equal(old.length,4);assert.deepEqual(compiled.filter(x=>x.id!==id),old);assert.equal(compiled.length,5);
  assert.equal(intervalAt(compiled,578.79),null);assert.equal(intervalAt(compiled,658.84),null);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,578.80,658.84,'A12','es','mapped']);
  assert.equal(navigationFor(compiled,610).previous.start,578.80);assert.equal(navigationFor(compiled,610).next.start,784.76);
  assert.deepEqual(filmsForLesson('A12').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['es',1,'Los estrechos del alma: Metzar Yam']]);
  assert.ok(!citationsForRecording(key).some(c=>c.at>=578.80&&c.at<658.84));
});
test('Original R051 speech cues move and rewind between three actual features of the recording-only diagram',()=>{
  const v=scene.scene.explanatory;
  assert.equal(v.id,'R051-SEA-AND-STRAIT');assert.equal(v.url,'/visuals/r051-sea-and-strait.svg');
  for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A12'),lang)[0].explanatory?.id,'A12-S01-D01');
  const original=buildWatchScenes(lessons.get('A12'),'es')[0].explanatory;
  assert.equal(recordingImportedVisual(original,key,id),v);
  assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);assert.equal(recordingImportedVisual(original,'EMU-L26-R050',id),null);
  assert.equal(recordingImportedVisual({id:'A12-S02-D01'},key,id),null);assert.deepEqual(importedRecordingCues(v,'EMU-L26-R050',id,578.8,658.84),[]);
  assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es&&p.x_pct>0&&p.y_pct>0));
  for(const [at,tag] of [[578.81,'open'],[591.85,'open'],[591.93,'opposite'],[644.77,'opposite'],[644.85,'constriction'],[658.83,'constriction'],[599,'opposite'],[579,'open']]){
    const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
  }
});
