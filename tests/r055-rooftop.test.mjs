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
const key='EMU-L26-R055',id=key+'-B02',film=getRecordingFilm(key),old=sourceIntervals(key,lessons);
const compiled=combineReviewedPrefix(compileRecordingFilm(film,lessons),old,film.reviewedThrough,film.reviewedBeatIds),scene=intervalAt(compiled,2110);
test('R055 adds only the rooftop illustration to the originally recorded class intervals',()=>{
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
  assert.equal(film.duration,2601.813333);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
  assert.equal(sourceWatchCoverageLabel(film,true,'en'),'Selected passages visualized');
  assert.equal(old.length,4);assert.equal(compiled.length,5);assert.deepEqual(compiled.filter(x=>x.id!==id),old);
  assert.equal(intervalAt(compiled,2088.09),null);assert.equal(intervalAt(compiled,2119.18),null);
  assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,2088.10,2119.18,'A03','en','mapped']);
  assert.equal(navigationFor(compiled,2110).previous.start,2088.10);assert.equal(navigationFor(compiled,2110).next,undefined);
  assert.deepEqual(filmsForLesson('A03').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['en',7,'Divine Knowledge and Genuine Human Agency']]);
  assert.ok(!citationsForRecording(key).some(c=>c.at>=2088.10&&c.at<2119.18));
});
test('A03 finds the related recording without relabeling it as a published clip source',()=>{
  assert.deepEqual(linkedLessons(key),['A08','A09','A03']);
  for(const related of ['A03','A08','A09'])assert.ok(sourcesForLesson(related).includes(key));
  assert.ok(!sourcesForLesson('A10').includes(key));
  assert.deepEqual(classMeta(key).exact,[]);
  assert.match(libraryPath({lesson:'A03',source:key,time:2111.2}),/lesson=A03&source=EMU-L26-R055&t=2111.2$/);
});
test('R055 distinguishes the view, separate routes, and the difference between seeing and causing; A03 unaffected',()=>{
  const v=scene.scene.explanatory;assert.equal(v.id,'R055-SEEING-NOT-CAUSING');assert.equal(v.url,'/visuals/r055-seeing-not-causing.svg');
  const svg=readFileSync(new URL('../public'+v.url,import.meta.url),'utf8');assert.match(svg,/^<svg[^>]+width="800" height="500" viewBox="0 0 800 500"/);
  for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A03'),lang)[6].explanatory?.id,'A03-S07-D01');
  const original=buildWatchScenes(lessons.get('A03'),'en')[6].explanatory;
  assert.equal(recordingImportedVisual(original,key,id),v);assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);assert.equal(recordingImportedVisual(original,'EMU-L26-R053',id),null);assert.equal(recordingImportedVisual({id:'A03-S06-D01'},key,id),null);
  assert.deepEqual(importedRecordingCues(v,'EMU-L26-R053',id,2088.10,2119.18),[]);assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es));
  const entry=recordingVisualAt(scene,2088.2-scene.start);assert.equal(entry.view,'diagram');assert.equal(entry.highlight,undefined);
  for(const [at,tag] of [[2093.4,'viewpoint'],[2098.67,'viewpoint'],[2098.75,'routes'],[2103.8,'routes'],[2103.9,'causality'],[2119.17,'causality'],[2093.5,'viewpoint']]){
    const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
  }
});
