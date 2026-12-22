import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addRepeatedHunger as add} from '../src/data/recording-r042-repeated-hunger.mjs';
const meta=JSON.parse(readFileSync(new URL('./R042-REPEATED-HUNGER.cues.json',import.meta.url)));
const source=meta.source,old={id:'old',start:2169.77,end:2198.26,scene:{explanatory:{url:meta.asset,labels:['hunger_signal','junction','directed_response'].map(id=>({id,detail:{en:'before'}}))}}};
test('same image, distinct episode, leaves original untouched',()=>{
 const rows=add(source,[old]);assert.equal(rows.length,2);assert.strictEqual(rows[0],old);
 assert.deepEqual(rows[1].scene.cues.map(c=>rows[1].scene.explanatory.labels[c.highlight].id),meta.cues.map(c=>c.label));
 for(let i=0;i<meta.cues.length;i++)assert.ok(Math.abs(rows[1].start+rows[1].scene.cues[i].at-meta.cues[i].time)<1e-7);
 assert.equal(rows[1].end,meta.range[1]);assert.equal(rows[1].scene.explanatory.url,meta.asset);assert.equal(old.scene.explanatory.labels[0].detail.en,'before');
 assert.strictEqual(add(source,rows),rows);
});
test('no collisions, wrong book, or guessed fallback when base art missing',()=>{
 const rows=[old,{id:'occupied',start:2366,end:2371}];assert.strictEqual(add(source,rows),rows);
 const solo=[old];assert.strictEqual(add('EMU-L26-R043',solo),solo);assert.deepEqual(add(source,[]),[]);
});
