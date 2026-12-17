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
const key='EMU-L26-R049',id=key+'-B02',film=getRecordingFilm(key),old=sourceIntervals(key,lessons);
const draft=compileRecordingFilm(film,lessons);
const compiled=combineReviewedPrefix(draft,old,film.reviewedThrough,film.reviewedBeatIds);
const scene=intervalAt(compiled,1900);
test('R049 inserts just one reviewed Spanish island between the four prior recording scenes',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2337.856);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
  assert.equal(sourceWatchCoverageLabel(film,true,'es'),'Escenas parciales');
  assert.equal(old.length,4);assert.equal(compiled.length,5);
  assert.deepEqual(compiled.filter(x=>x.id!==id),old);
  assert.equal(intervalAt(compiled,1883.55),null);assert.equal(intervalAt(compiled,1916.32),null);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,1883.56,1916.32,'A03','es','mapped']);
  assert.equal(navigationFor(compiled,1900).previous.start,1883.56);assert.equal(navigationFor(compiled,1900).next.start,1925.46);
  assert.deepEqual(filmsForLesson('A03').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['es',4,'Límites y la elección de la autolimitación']]);
  assert.ok(!citationsForRecording(key).some(c=>c.at>=1883.56&&c.at<1916.32));
});
test('R049 measured pebbles follow only the spoken comparison and never replace lesson artwork',()=>{
  const v=scene.scene.explanatory;
  assert.equal(v.id,'R049-MEASURED-PEBBLES');
  const original=buildWatchScenes(lessons.get('A03'),'es')[3].explanatory;
  for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A03'),lang)[3].explanatory?.id,'A03-S04-D01');
  assert.equal(recordingImportedVisual(original,key,id),v);
  assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);
  assert.equal(recordingImportedVisual({id:'A03-S03-D01'},key,id),null);
  assert.equal(recordingImportedVisual(original,'EMU-L26-R050',id),null);
  assert.deepEqual(importedRecordingCues(v,'EMU-L26-R050',id,1883.56,1916.32),[]);
  assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es&&p.x_pct>0&&p.y_pct>0));
  for(const [at,tag] of [[1883.56,'spacing'],[1896,'spacing'],[1897.23,'fall'],[1908,'fall'],[1911.59,'place'],[1903,'fall'],[1890,'spacing']]){
    const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
  }
});
