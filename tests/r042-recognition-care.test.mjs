import {test} from 'node:test';
import assert from 'node:assert/strict';
import {draftRecognitionCareRow,refineR042RecognitionCare as refine} from '../src/data/recording-r042-recognition-care.mjs';
const source='EMU-L26-R042';
const prior={id:'R042-REPEATED-HUNGER-233747',start:2337.47,end:2367.41,scene:{explanatory:{id:'R042-HUNGER-RELIEF-AND-NEED',url:'/visuals/gemini/A09-S06-D01.svg'}}};
test('precise original source interval; two semantic cue points, before conservative speaker boundary',()=>{
 const r=draftRecognitionCareRow(),c=r.scene.cues;
 assert.equal(r.start,2415.58);assert.equal(r.end,2426.40);assert(r.end<2426.98);
 assert.equal(r.lesson,'A09');assert.equal(r.language,'es');assert.equal(r.scene.explanatory.url,'/visuals/source-watch/R042-RECOGNITION-AND-CARE.svg');
 assert.deepEqual(c.map(x=>[+(r.start+x.at).toFixed(2),r.scene.explanatory.labels[x.highlight].id]),[[2417.84,'connection'],[2422.68,'identity']]);
 assert(c.every(x=>x.at>=0&&x.at<r.end-r.start));
});
test('safe insertion, prior rows unchanged by identity, no overwrite, exact known preceding occurrence',()=>{
 const after={id:'later',start:2426.98,end:2450},before=[prior,after],snapshot=JSON.stringify(before);
 const out=refine(source,before);assert.equal(out.length,3);assert.strictEqual(out[0],prior);assert.strictEqual(out[2],after);assert.equal(JSON.stringify(before),snapshot);
 assert.strictEqual(refine(source,out),out);assert.strictEqual(refine('other',before),before);
 const conflict=[prior,{id:'conflict',start:2419,end:2427}];assert.strictEqual(refine(source,conflict),conflict);
 const missing=[after];assert.strictEqual(refine(source,missing),missing);
 const changed=[{...prior,start:2337.50},after];assert.strictEqual(refine(source,changed),changed);
});
import {sourceIntervals,intervalAt} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import fs from 'node:fs';
test('actual R042 route activates exactly two cue labels and conservative bookends',()=>{
 const rows=sourceIntervals(source,new Map()),r=intervalAt(rows,2416);
 assert.equal(r.id,'R042-RECOGNITION-CARE-241558');assert.ok(fs.existsSync('public'+r.scene.explanatory.url));
 const l=at=>r.scene.explanatory.labels[recordingVisualAt(r,at-r.start).highlight]?.id;
 assert.deepEqual([2416,2417.86,2422.5,2422.7,2426.39,2417.87].map(l),[undefined,'connection','connection','identity','identity','connection']);
 assert.equal(intervalAt(rows,2415.57),null);assert.notEqual(intervalAt(rows,2426.4)?.id,r.id);
});
