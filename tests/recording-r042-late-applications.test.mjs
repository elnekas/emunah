import {test} from 'node:test';
import assert from 'node:assert/strict';
import {refineR042LateApplications as refine} from '../src/data/recording-r042-late-applications.mjs';
const source='EMU-L26-R042';
const old=[
 {id:'brothers',start:1258.64,end:1315.09},
 {id:'frontier',start:1429.50,end:1470.67},
 {id:'rest',start:1896.48,end:1927.59},
 {id:'first-hunger',start:2169.77,end:2198.26,scene:{explanatory:{id:'R042-HUNGER-CHOICE',variant:'imported',url:'/visuals/gemini/A09-S06-D01.svg',labels:['hunger_signal','junction','directed_response'].map(id=>({id,detail:{en:'old unchanged'}}))}}}
];
test('combined local candidates add exactly four windows and never modify old objects',()=>{
 const before=JSON.stringify(old),rows=refine(source,old);
 assert.equal(rows.length,8);assert.equal(JSON.stringify(old),before);
 for (const o of old) assert.strictEqual(rows.find(x=>x.id===o.id),o);
 const additions=rows.filter(x=>!old.includes(x));
 assert.deepEqual(additions.map(x=>[x.start,x.end,x.lesson,x.scene.cues.length]),[[1343.78,1384.98,'A16',5],[1981.11,2030.38,'A09',5],[2087.26,2130.02,'A09',3],[2337.47,2367.41,'A09',4]]);
 assert.equal(additions.reduce((n,x)=>n+x.scene.cues.length,0),17);
 assert.strictEqual(refine(source,rows),rows);
 assert.strictEqual(refine('EMU-L26-R045',old),old);
 assert.ok(rows.every((r,i)=>!i||rows[i-1].end<=r.start));
});
test('overlap guard still allows independent candidate; repeated hunger requires exact older artwork',()=>{
 const conflict=[...old,{id:'already-existing',start:1982,end:1983}];
 const rows=refine(source,conflict);
 assert.ok(rows.some(x=>x.id==='already-existing'));
 assert.equal(rows.length,conflict.length+3);
 assert.ok(!rows.some(x=>x.id==='R042-NOURISH-BOTH-198111'));
 const without=old.slice(0,-1);
 assert.equal(refine(source,without).length,without.length+3);
});
