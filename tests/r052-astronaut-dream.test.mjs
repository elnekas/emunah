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
const key='EMU-L26-R052',id=key+'-B02',film=getRecordingFilm(key),old=sourceIntervals(key,lessons);
const compiled=combineReviewedPrefix(compileRecordingFilm(film,lessons),old,film.reviewedThrough,film.reviewedBeatIds), scene=intervalAt(compiled,1526);
test('R052 maps just the imagined astronaut while keeping every old interval on its original clock',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2478.848);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);assert.equal(sourceWatchCoverageLabel(film,true,'es'),'Escenas parciales');
  assert.equal(old.length,4);assert.equal(compiled.length,5);assert.deepEqual(compiled.filter(x=>x.id!==id),old);assert.equal(intervalAt(compiled,1511.01),null);assert.equal(intervalAt(compiled,1543.62),null);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,1511.02,1543.62,'A12','es','mapped']);assert.equal(navigationFor(compiled,1526).previous.start,1511.02);assert.equal(navigationFor(compiled,1526).next.start,1679.24);assert.deepEqual(filmsForLesson('A12').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['es',6,'Yosef y sus hermanos: El exilio del soñador']]);assert.ok(!citationsForRecording(key).some(c=>c.at>=1511.02&&c.at<1543.62));
});
test('R052 original words sequence a drawing, a grade sheet and the put-away drawing; no changes to lesson artwork',()=>{
 const v=scene.scene.explanatory; assert.equal(v.id,'R052-ASTRONAUT-DREAM'); assert.equal(v.url,'/visuals/r052-astronaut-dream.svg');
 // ImportedLessonDiagram fixes its canvas at 8:5 with overflow hidden.
 const svg=readFileSync(new URL('../public'+v.url,import.meta.url),'utf8');
 assert.match(svg,/^<svg[^>]+width="800" height="500" viewBox="0 0 800 500"/);
 for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A12'),lang)[5].explanatory?.id,'A12-S06-D01');
 const original=buildWatchScenes(lessons.get('A12'),'es')[5].explanatory;
 assert.equal(recordingImportedVisual(original,key,id),v);assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);assert.equal(recordingImportedVisual(original,'EMU-L26-R051',id),null);assert.equal(recordingImportedVisual({id:'A12-S05-D01'},key,id),null);assert.deepEqual(importedRecordingCues(v,'EMU-L26-R051',id,1511.02,1543.62),[]);assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es));
 for(const [at,tag] of [[1511.03,'dream'],[1521.86,'dream'],[1521.93,'grades'],[1530.74,'grades'],[1530.81,'hide'],[1543.61,'hide'],[1525,'grades'],[1511.4,'dream']]){
   const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
 }
});
