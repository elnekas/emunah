import {test} from 'node:test';import assert from 'node:assert/strict';import {refineR042NeedLookback as refine} from '../src/data/recording-r042-need-lookback.mjs';
const src='EMU-L26-R042';
const prior={id:'R042-ANTICIPATE-NEEDS-208726',start:2087.26,end:2130.02,scene:{explanatory:{id:'R042-ANTICIPATE-NEEDS',url:'/visuals/source-watch/R042-ANTICIPATE-NEEDS.svg',en:{alt:'Day planner and alarm'},es:{alt:'Agenda y despertador'},labels:[{id:'listen'}]}}};
const target={id:'topic:A09:Escuchar el cuerpo sin darle el mando',type:'topic',start:2130.02,end:2169.77,lesson:'A09',language:'es',heading:'Escuchar el cuerpo sin darle el mando',scene:{figure:{kind:'chain',steps:[{primary:'Cansancio real'},{primary:'Necesidad del cuerpo'}]},clip:{duration_seconds:39.75},cues:[]}};
const next={id:'hunger',start:2169.77,end:2198.26};
test('upgrade exact existing topic, preserve original metadata, generic fallback and other rows',()=>{
 const old=[prior,target,next],snapshot=JSON.stringify(old),out=refine(src,old);
 assert.equal(out.length,old.length);assert.strictEqual(out[0],prior);assert.strictEqual(out[2],next);assert.equal(JSON.stringify(old),snapshot);
 assert.deepEqual({...out[1],scene:target.scene},target);
 assert.strictEqual(out[1].scene.figure,target.scene.figure);assert.strictEqual(out[1].scene.clip,target.scene.clip);
 assert.equal(out[1].scene.explanatory.url,prior.scene.explanatory.url);
 assert.deepEqual(out[1].scene.cues.map(c=>[+(target.start+c.at).toFixed(2),out[1].scene.explanatory.labels[c.highlight].id]),[[2130.38,'urgent'],[2140.94,'lookback']]);
 assert.strictEqual(refine(src,out),out);assert.strictEqual(refine('other',old),old);
});
test('exact passage and no competing cue/art; no guesses when original scene absent',()=>{
 for(const change of [{...target,start:2130.05},{...target,scene:{...target.scene,cues:[{at:1,highlight:0}]}},{...target,scene:{...target.scene,explanatory:{id:'already'}}}]){
 const rows=[prior,change,next];assert.strictEqual(refine(src,rows),rows);
 }
 const rows=[target,next];assert.strictEqual(refine(src,rows),rows);
});
import {sourceIntervals,intervalAt} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import fs from 'node:fs';
test('actual route upgrades exact mapped topic with stable original art and clock',()=>{
 const rows=sourceIntervals(src,new Map()),r=intervalAt(rows,2131);
 assert.equal(r.id,target.id);assert.equal(r.start,2130.02);assert.equal(r.end,2169.77);
 assert.equal(r.scene.explanatory.id,'R042-NEED-LOOKBACK');assert.ok(fs.existsSync('public'+r.scene.explanatory.url));
 const chosen=at=>r.scene.explanatory.labels[recordingVisualAt(r,at-r.start).highlight]?.id;
 assert.deepEqual([2130.05,2130.39,2140.80,2140.95,2169.76,2130.4].map(chosen),[undefined,'urgent','urgent','lookback','lookback','urgent']);
 assert.equal(intervalAt(rows,2169.77).id,'R042-HUNGER-216977');
 assert.equal(intervalAt(rows,2130.019).id,prior.id);
});
