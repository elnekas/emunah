import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {getRecordingFilm,compileRecordingFilm,validateRecordingFilm,recordingVisualAt,filmsForLesson} from '../src/lib/recording-first.js';
import {sourceIntervals,intervalAt,combineReviewedPrefix,navigationFor,sourceWatchCoverageLabel} from '../src/lib/source-watch.js';
import {recordingImportedVisual,importedRecordingCues} from '../src/data/imported-recording-cues.js';
import {classMeta,linkedLessons,libraryPath,sourcesForLesson} from '../src/data/source-library.js';
import {sourceEditPlayback} from '../src/data/source-edit-playback.js';
import {citationsForRecording} from '../src/lib/torah-citations.js';
const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).map(l=>{
  for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');
  return [l.lesson_key,l];
}));
const key='EMU-L26-R057',id=key+'-B02',film=getRecordingFilm(key),old=sourceIntervals(key,lessons);
const compiled=combineReviewedPrefix(compileRecordingFilm(film,lessons),old,film.reviewedThrough,film.reviewedBeatIds),scene=intervalAt(compiled,2260);
test('R057 adds the bounded travel analogy without changing the four older scenes or original clock',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2658.346667);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
  assert.equal(sourceWatchCoverageLabel(film,true,'es'),'Escenas parciales');
  assert.equal(old.length,4);assert.equal(compiled.length,5);assert.deepEqual(compiled.filter(x=>x.id!==id),old);
  assert.equal(intervalAt(compiled,2231.49),null);assert.equal(intervalAt(compiled,2268.06),null);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,2231.50,2268.06,'A19','es','mapped']);
  assert.equal(navigationFor(compiled,2260).previous.start,2231.50);assert.equal(navigationFor(compiled,2260).next,undefined);
  assert.deepEqual(filmsForLesson('A19').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['es',7,'La Interacción Armoniosa de Dos Modelos de Gobierno']]);
  assert.ok(!citationsForRecording(key).some(c=>c.at>=2231.50&&c.at<2268.06));
});
test('A19 finds the related recording without relabeling it as a published excerpt source',()=>{
  assert.deepEqual(linkedLessons(key),['A01','A07','A19']);
  for(const related of ['A01','A07','A19'])assert.ok(sourcesForLesson(related).includes(key));
  assert.ok(!sourcesForLesson('A10').includes(key));assert.deepEqual(classMeta(key).exact,[]);
  assert.match(libraryPath({lesson:'A19',source:key,time:2260.5}),/lesson=A19&source=EMU-L26-R057&t=2260.5$/);
});
test('R057 marks decision, harder travel and overall direction when spoken, not on the A19 lesson artwork',()=>{
  const v=scene.scene.explanatory;assert.equal(v.id,'R057-VIAJE-TURBULENCIA');assert.equal(v.url,'/visuals/r057-viaje-turbulencia.svg');
  const svg=readFileSync(new URL('../public'+v.url,import.meta.url),'utf8');assert.match(svg,/^<svg[^>]+width="800" height="500" viewBox="0 0 800 500"/);
  for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A19'),lang)[6].explanatory?.id,'A19-S07-D01');
  const original=buildWatchScenes(lessons.get('A19'),'es')[6].explanatory;
  assert.equal(recordingImportedVisual(original,key,id),v);assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);assert.equal(recordingImportedVisual(original,'EMU-L26-R055',id),null);assert.equal(recordingImportedVisual({id:'A19-S06-D01'},key,id),null);
  assert.deepEqual(importedRecordingCues(v,'EMU-L26-R055',id,2231.50,2268.06),[]);assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es));
  const entry=recordingVisualAt(scene,2231.6-scene.start);assert.equal(entry.view,'diagram');assert.equal(entry.highlight,undefined);
  for(const [at,tag] of [[2232.20,'choice'],[2245.28,'choice'],[2245.35,'rougher'],[2258.52,'rougher'],[2258.60,'direction'],[2268.05,'direction'],[2246,'rougher']]){
    const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
  }
});
