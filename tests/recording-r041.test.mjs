import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {r041Film,r041ApprovedVisualPaths,r041VisualPackage} from '../src/data/recording-r041.js';
import {recordingFilms} from '../src/data/recording-first.js';
import {validateRecordingFilm,compileRecordingFilm,recordingVisualAt,recordingFilmLessons} from '../src/lib/recording-first.js';
import {sourceWatchCoverageLabel} from '../src/lib/source-watch.js';
import {linkedLessons} from '../src/data/source-library.js';
const key='EMU-L26-R041';
const lessons=new Map(['A08','A09','A11','A12','A15'].map(k=>[k,{lesson_key:k,article_markdown_es:readFileSync(new URL('../data/lessons/'+k+'_es.md',import.meta.url),'utf8')}]));
test('R041 keeps exact source duration and 32 ordered intervals',()=>{
 assert.equal(recordingFilms[key],r041Film);
 assert.equal(r041Film.duration,2281.92);
 assert.equal(validateRecordingFilm(r041Film).ok,true);
 assert.equal(r041Film.beats.length,32);
 assert.equal(r041Film.beats[0].start,0);
 assert.equal(r041Film.beats.at(-1).end,2281.92);
 for(let i=1;i<32;i++)assert.equal(r041Film.beats[i-1].end,r041Film.beats[i].start);
 assert.deepEqual(new Set(recordingFilmLessons(key)),new Set(lessons.keys()));
 assert.deepEqual(new Set(linkedLessons(key)),new Set(lessons.keys()));
 assert.match(sourceWatchCoverageLabel(r041Film,true,'es'),/tiempos aproximados/);
});
test('all mapped R041 scenes match the actual canonical Spanish articles and exact approved diagram/art paths',()=>{
 const rows=compileRecordingFilm(r041Film,lessons);
 assert.equal(rows.length,32);
 assert.equal(rows.filter(r=>r.type==='mapped').length,27);
 for(const r of rows){
  const props=[r.scene.image?.url,r.scene.explanatory?.url].filter(Boolean);
  assert.deepEqual(new Set(props),new Set(r041ApprovedVisualPaths[r.id]||[]),r.id);
  assert.equal(r.scene.figure,null);assert.equal(r.scene.diagram,null);
  assert.deepEqual(r.scene.cues,[]);
  assert.equal(recordingVisualAt(r,0).hold,true);
  assert.equal(recordingVisualAt(r,0).highlight,undefined);
 }
 for(const i of ['R041.C04','R041.C24','R041.C26','R041.C31']) {
  const r=rows.find(x=>x.id===i);assert.equal(r.scene.explanatory,null);assert.equal(recordingVisualAt(r,3).view,'art');
 }
 assert.match(rows.find(x=>x.id==='R041.C07').scene.note,/nivel superior/);
 assert.match(rows.find(x=>x.id==='R041.C28').scene.note,/Avimélej/);
});
test('unknown lesson data and changed cue boundaries fail closed',()=>{
 const rows=compileRecordingFilm(r041Film,new Map());
 for(const r of rows){assert.equal(r.type,'unreviewed');assert.equal(r.scene.image,null);assert.equal(r.scene.explanatory,null);}
 const beat=r041Film.beats[2];
 assert.equal(r041VisualPackage({...r041Film,sourceKey:'NOT-R041'},beat,{}),null);
 assert.equal(r041VisualPackage({...r041Film,language:'en'},beat,{}).matched,false);
 for(const invalid of [{...beat,start:beat.start+1},{...beat,canonicalHeading:'unrelated'},{...beat,language:'en'},{...beat,id:'new'}]){
  assert.equal(r041VisualPackage(r041Film,invalid,{}).matched,false);
 }
});
