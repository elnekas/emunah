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
const key='EMU-L26-R058',id=key+'-B02',film=getRecordingFilm(key),old=sourceIntervals(key,lessons);
const compiled=combineReviewedPrefix(compileRecordingFilm(film,lessons),old,film.reviewedThrough,film.reviewedBeatIds),scene=intervalAt(compiled,1206.2);
test('R058 keeps all four prior intervals and the original audio clock; only a single reviewed window is inserted',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2275.946667);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
  assert.equal(sourceWatchCoverageLabel(film,true,'es'),'Escenas parciales');
  assert.deepEqual(old.map(x=>[x.start,x.end]),[[340.9,390.9],[501.42,551.42],[680.02,730.02],[1470.16,1528.86]]);
  assert.equal(compiled.length,5);assert.deepEqual(compiled.filter(x=>x.id!==id),old);
  assert.equal(intervalAt(compiled,1175.19),null);assert.equal(intervalAt(compiled,1214.90),null);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,1175.20,1214.90,'A05','es','mapped']);
  assert.equal(navigationFor(compiled,1206.2).next.start,1470.16);
  assert.equal(navigationFor(compiled,1470.16).previous.start,1175.20);
  assert.deepEqual(filmsForLesson('A05').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['es',3,'Más allá del efecto dominó']]);
  assert.deepEqual(citationsForRecording(key).map(c=>c.at).sort((a,b)=>a-b),[764.54,845.92,916.28,1049.82,1145.34,1151.08,1216.9,1358.08,1745.8,1823.34,2010.88,2020.30,2084.5,2087.04,2113.88,2120.04]);
});
test('R058 does not change related lesson metadata or register a published excerpt',()=>{
  assert.deepEqual(linkedLessons(key),['A05','A07']);
  for(const related of ['A05','A07'])assert.ok(sourcesForLesson(related).includes(key));
  assert.ok(!sourcesForLesson('A10').includes(key));assert.deepEqual(classMeta(key).exact,[]);
  assert.match(libraryPath({lesson:'A05',source:key,time:1206.2}),/lesson=A05&source=EMU-L26-R058&t=1206.2$/);
});
test('Cues highlight cause and effect, the North Pole, and the full chain in original spoken order, only in the source recording',()=>{
  const v=scene.scene.explanatory;assert.equal(v.id,'R058-POLO-NORTE');assert.equal(v.url,'/visuals/r058-polo-norte.svg');
  const svg=readFileSync(new URL('../public'+v.url,import.meta.url),'utf8');assert.match(svg,/^<svg[^>]+width="800" height="500" viewBox="0 0 800 500"/);
  for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A05'),lang)[2].explanatory?.id,'A05-S03-D01');
  const original=buildWatchScenes(lessons.get('A05'),'es')[2].explanatory;
  assert.equal(recordingImportedVisual(original,key,id),v);assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);assert.equal(recordingImportedVisual(original,'EMU-L26-R055',id),null);assert.equal(recordingImportedVisual({id:'A05-S02-D01'},key,id),null);
  assert.deepEqual(importedRecordingCues(v,'EMU-L26-R055',id,1175.20,1214.90),[]);assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es));
  const entry=recordingVisualAt(scene,1175.40-scene.start);assert.equal(entry.view,'diagram');assert.equal(entry.highlight,undefined);
  for(const [at,tag] of [[1182.33,'cause'],[1189.11,'cause'],[1189.20,'pole'],[1202.93,'pole'],[1203.02,'whole'],[1214.88,'whole'],[1191.10,'pole']]){
    const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
  }
});
