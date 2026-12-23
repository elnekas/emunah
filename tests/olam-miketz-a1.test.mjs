import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {score,marks} from '../public/olam-katan/stage/miketz-local/a1-score.js';
import {facingGround,modelUrl,readRelief,sectors} from '../public/olam-katan/stage/miketz-local/kit.js';
const base=new URL('../public/olam-katan/stage/miketz-local/a1-media/',import.meta.url);
const book=JSON.parse(await readFile(new URL('manifest.json',base)));
const tables={...book.actors,...book.props};
const model=await readFile(modelUrl), ground=readRelief(model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength)).ground;
const slots=new Map();
test('private A1 media match the manifests and committed clock boundaries',async()=>{
 const all=[...Object.values(tables),book.prison,book.audio.en];
 assert.equal(book.nFiles,all.length);assert.equal((await readdir(base)).length,all.length+1);
 for(const o of all){const digest=createHash('sha256').update(await readFile(new URL(o.url,base))).digest('hex');assert.equal(digest,o.sha256);assert.ok(o.url.startsWith(digest.slice(0,12)+'-'));}
 assert.deepEqual(book.audio.en.beats.map(x=>x.visualStart),marks.slice(0,-1));assert.deepEqual(book.audio.en.beats.map(x=>x.visualEnd),marks.slice(1));
 assert.equal(book.audio.en.duration,59.28);
});
test('all 1,423 sampled A1 cues resolve, herds stay planted and no asset casts an eighth cow',()=>{
 for(let f=0;f<=Math.floor(marks.at(-1)*24);f++){
  const t=f/24,{cast,location}=score(t);
  for(const group of ['healthy','gaunt'])assert.ok(cast.filter(o=>o.asset===group).length<=7);
  for(const o of cast){
   assert.ok(tables[o.asset]?.frames.some(fr=>fr.name===o.frame),`${o.asset}:${o.frame}`);
   assert.equal(o.y,0);
   if(location==='egypt')assert.notEqual(facingGround(ground,sectors[0].angle,o.x,o.z),null,`${o.name} not on terrain`);
   if(o.asset==='gaunt'||o.asset==='healthy'){
    const mark=slots.get(o.name);if(mark)assert.deepEqual(mark,[o.x,o.z]);else slots.set(o.name,[o.x,o.z]);
   }
  }
 }
 assert.equal(slots.size,14);
 assert.equal(score(1.9).site,'nile');
 assert.deepEqual(score(1.9).cast,score(0).cast);
 assert.deepEqual(score(1.9).cast[0],score(6.6).cast[0]);
 assert.equal(score(1.9).cast.length,1);
 assert.equal(score(6.6).cast.filter(o=>o.asset==='healthy').length,7);
 assert.deepEqual(['healthy','gaunt'].map(g=>score(12.1).cast.filter(c=>c.asset===g&&c.opacity>.9).length),[7,7]);
 assert.deepEqual(score(21.3).cast.map(o=>o.asset),['full']);assert.deepEqual(score(27.1).cast.map(o=>o.asset),['scorched']);
 assert.equal(score(55.1).site,'prison');assert.ok(score(58.3).cast.some(o=>o.asset==='courtYosef'));
});
