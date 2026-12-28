import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {score,marks,beatIds,view} from '../public/olam-katan/stage/miketz-local/a3-score.js';
import {facingGround,modelUrl,readRelief,sectors} from '../public/olam-katan/stage/miketz-local/kit.js';
const path=new URL('../public/olam-katan/stage/miketz-local/',import.meta.url), dir=new URL('a3-media/',path);
const prior=JSON.parse(await readFile(new URL('a1-media/manifest.json',path))), book=JSON.parse(await readFile(new URL('manifest.json',dir)));
const content={...prior.actors,...book.actors,...book.props}, media=[...Object.values({...book.actors,...book.props}),book.audio.en];
const glb=await readFile(modelUrl), {ground}=readRelief(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength));
test('private A3 Workshop assets and original voice match their hashes, and use five canonical beats',async()=>{
 assert.deepEqual((await readdir(dir)).sort(),['manifest.json',...media.map(e=>e.url)].sort());
 for(const e of media)assert.equal(createHash('sha256').update(await readFile(new URL(e.url,dir))).digest('hex'),e.sha256);
 assert.deepEqual(book.audio.en.beats.map(b=>b.id),beatIds);assert.deepEqual(book.audio.en.beats.map(b=>b.visualStart),marks.slice(0,-1));
 assert.deepEqual(book.audio.en.beats.map(b=>b.visualEnd),marks.slice(1));assert.equal(book.audio.en.duration,60.88);
});
test('sampled A3 poses stay on land, dress changes after gifts, and the brothers enter in birth order',()=>{
 for(let i=0;i<=Math.floor(marks.at(-1)*24);i++){
  const t=i/24,s=score(t);assert.ok(view[s.site]);
  for(const f of s.cast){assert.ok(content[f.asset]?.frames.some(o=>o.name===f.frame));assert.notEqual(facingGround(ground,sectors[0].angle,f.x,f.z),null);assert.equal(f.y,0);}
  if(t<17.12)assert.ok(!s.cast.some(a=>a.asset==='yosef-viceroy'));
 }
 assert.equal(score(12).card,'gifts');assert.equal(score(19).site,'chariot');
 assert.equal(score(37).site,'field');assert.equal(score(44).site,'storage');
 assert.equal(score(49).card,'menashe');assert.equal(score(59).card,'ephraim');
});
