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
const key='EMU-L26-R053',id=key+'-B02',film=getRecordingFilm(key),old=sourceIntervals(key,lessons);
const compiled=combineReviewedPrefix(compileRecordingFilm(film,lessons),old,film.reviewedThrough,film.reviewedBeatIds),scene=intervalAt(compiled,580);
test('R053 adds only the independently delimited theater passage to its original recording clock',()=>{
 assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:1,gaps:0,pending:2,noninstructional:0});
 assert.equal(film.duration,2238.378667);assert.equal(film.reviewedThrough,0);assert.ok(!sourceEditPlayback[key]);
 assert.equal(sourceWatchCoverageLabel(film,true,'en'),'Selected passages visualized');
 assert.equal(old.length,5);assert.equal(compiled.length,6);assert.deepEqual(compiled.filter(x=>x.id!==id),old);
 assert.equal(intervalAt(compiled,565.59),null);assert.equal(intervalAt(compiled,589.30),null);
 assert.deepEqual([scene.id,scene.start,scene.end,scene.key,scene.language,scene.type],[id,565.60,589.30,'A01','en','mapped']);
 assert.equal(navigationFor(compiled,580).previous.start,565.60);assert.equal(navigationFor(compiled,580).next.start,679.22);
 assert.deepEqual(filmsForLesson('A01').filter(r=>r.source===key).map(r=>[r.language,r.ordinal,r.heading]),[['en',5,'Placing Known Objects on the Stage of Consciousness']]);
 assert.ok(!citationsForRecording(key).some(c=>c.at>=565.60&&c.at<589.30));
});
test('R053 waits for the spoken cue then marks the theater, stage and observer, with inherited lesson diagram untouched',()=>{
 const v=scene.scene.explanatory;assert.equal(v.id,'R053-THREE-THINGS');assert.equal(v.url,'/visuals/r053-three-things.svg');
 const svg=readFileSync(new URL('../public'+v.url,import.meta.url),'utf8');assert.match(svg,/^<svg[^>]+width="800" height="500" viewBox="0 0 800 500"/);
 for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A01'),lang)[4].explanatory?.id,'A01-S05-D01');
 const original=buildWatchScenes(lessons.get('A01'),'en')[4].explanatory;
 assert.equal(recordingImportedVisual(original,key,id),v);assert.equal(recordingImportedVisual(original,key,key+'-B03'),null);assert.equal(recordingImportedVisual(original,'EMU-L26-R052',id),null);assert.equal(recordingImportedVisual({id:'A01-S07-D01'},key,id),null);
 assert.deepEqual(importedRecordingCues(v,'EMU-L26-R052',id,565.60,589.30),[]);assert.ok(v.labels.every(p=>p.en&&p.es&&p.detail.en&&p.detail.es));
 const entry=recordingVisualAt(scene,565.7-scene.start);assert.equal(entry.view,'diagram');assert.equal(entry.highlight,undefined);
 for(const [at,tag] of [[569.79,'theater'],[574.64,'theater'],[574.71,'stage'],[586.02,'stage'],[586.10,'observer'],[589.29,'observer'],[569.8,'theater']]){
   const cue=recordingVisualAt(scene,at-scene.start);assert.equal(cue.view,'diagram');assert.equal(v.labels[cue.highlight].id,tag);
 }
});
