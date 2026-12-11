import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { batchOnePlacements, batchOneVisuals } from '../src/data/explanatory-visuals-batch-one.js';
import { buildWatchScenes, sectionVisualAt } from '../src/lib/lesson-watch.js';
import { geminiCoursePlacements } from '../src/data/gemini-course-assets.js';

test('batch diagrams are distinct and resolve against actual bilingual lesson headings',()=>{
 const shapes=new Set();
 for(const v of Object.values(batchOneVisuals)){
  const marks=JSON.stringify(v.paths);
  assert.ok(v.paths.length>=3 && !shapes.has(marks));
  shapes.add(marks);
  for(const l of ['en','es'])assert.equal(v[l].labels.length,3);
 }
 assert.equal(shapes.size,14);
 for(const l of ['A03','A04']){
  for(const lang of ['en','es']){
   const article=fs.readFileSync(new URL('../data/lessons/'+l+'_'+lang+'.md',import.meta.url),'utf8');
   const scenes=buildWatchScenes({lesson_key:l,['article_markdown_'+lang]:article},lang);
   for(const [k,v] of Object.entries(batchOnePlacements).filter(([k])=>k.startsWith(l+':'))){
    const s=scenes[Number(k.split(':')[1])-1];
    assert.ok(s,k+' '+lang);
    if (geminiCoursePlacements[k]) assert.equal(s.explanatory?.id,geminiCoursePlacements[k].concept,k+' '+lang);
    else assert.equal(s.explanatory,batchOneVisuals[v.concept],k+' '+lang);
    assert.equal(sectionVisualAt(s,0).view,'diagram');
    assert.deepEqual(s.cues,[]);
   }
  }
 }
});
