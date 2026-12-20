import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sourceIntervals,intervalAt} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import {refineR041Independence} from '../src/data/recording-r041-independence.js';
import {geminiCourseDiagrams} from '../src/data/gemini-course-assets.js';
const source='EMU-L26-R041';
const lesson=JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).find(l=>l.lesson_key==='A08');
lesson.article_markdown_es=readFileSync(new URL('../data/lessons/A08_es.md',import.meta.url),'utf8');
const intervals=sourceIntervals(source,new Map([['A08',lesson]]));
test('R041 keeps its introductory and subsequent topics and adds the exact original-clock A08 §4 visual',()=>{
  assert.deepEqual(intervals.map(x=>[x.start,x.end,x.type,x.ordinal]),[[39.8,57.95,'topic',6],[57.95,117.77,'mapped',4],[217.06,275.98,'topic',3],[481.1,539.74,'topic',4]]);
  const row=intervalAt(intervals,106);
  assert.equal(row.language,'es');
  assert.equal(row.scene.explanatory.url,geminiCourseDiagrams['A08-S04-D01'].url);
  const highlight=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
  assert.deepEqual([highlight(60),highlight(97),highlight(106)],[undefined,'no_choice','earned_choices']);
  assert.deepEqual(row.scene.cues.map(c=>+(c.at+row.start).toFixed(2)),[96.54,105.62]);
  assert.equal(intervalAt(intervals,117.77),null);
  assert.equal(intervalAt(intervals,240).heading,'Cercanía y semejanza');
});
test('the extension is rejected if any neighboring teaching row competes for its range',()=>{
  const old={type:'topic',lesson:'A08',ordinal:6,language:'es',heading:'El pan de la vergüenza',start:39.8,end:89.8,scene:{}};
  const clash=[old,{start:90,end:95}];
  assert.equal(refineR041Independence(source,clash),clash);
  assert.equal(refineR041Independence('EMU-L26-R042',clash),clash);
});
