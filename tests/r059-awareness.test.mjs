import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {intervalAt, sourceIntervals, navigationFor} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import {refineR059Awareness} from '../src/data/recording-r059-awareness.js';

const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).map(l=>{
  for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');
  return [l.lesson_key,l];
}));
const key='EMU-L26-R059', rows=sourceIntervals(key,lessons), active=intervalAt(rows,67);
test('R059 keeps all five original topic windows and keeps the direct-awareness timing unchanged',()=>{
  assert.deepEqual(rows.map(x=>[x.start,x.end,x.type]),[[35.14,85.14,'mapped'],[477.9,533.1,'topic'],[1232.32,1293.58,'mapped'],[1682.94,1738.88,'topic'],[1833.32,1883.32,'topic']]);
  assert.equal(navigationFor(rows,67).next.start,477.9);
  assert.equal(active.scene.explanatory.id,'R059-DIRECT-AWARENESS');
  const others=rows.slice(1); assert.deepEqual(refineR059Awareness(key,others),others);
  assert.equal(refineR059Awareness('EMU-L26-R058',rows),rows);
  assert.equal(intervalAt(rows,85.14),null);
  assert.equal(refineR059Awareness(key,[{...rows[0],type:'topic',end:85.15}])[0].type,'topic');
});
test('Original recording highlights follow the spoken distinction without replacing Lesson 1 art',()=>{
  const visual=active.scene.explanatory;
  const svg=readFileSync(new URL('../public'+visual.url,import.meta.url),'utf8');
  assert.match(svg,/^<svg[^>]+viewBox="0 0 800 500"/);
  assert.ok(visual.labels.every(x=>x.en&&x.es&&x.detail.en&&x.detail.es));
  for(const [at,id] of [[35.99,'present'],[52,'senses'],[66,'present'],[73,'world']]){
    const cue=recordingVisualAt(active,at-active.start);
    assert.equal(cue.view,'diagram'); assert.equal(visual.labels[cue.highlight].id,id);
  }
  for(const lang of ['en','es']) assert.equal(buildWatchScenes(lessons.get('A01'),lang)[6].explanatory.id,'A01-S07-D01');
});
