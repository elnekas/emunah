import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {score,marks,beatIds,view,titles,ten} from '../public/olam-katan/stage/miketz-local/a4-score.js';
import {facingGround,modelUrl,readRelief,sectors} from '../public/olam-katan/stage/miketz-local/kit.js';
const p=new URL('../public/olam-katan/stage/miketz-local/',import.meta.url);
const reads=async n=>JSON.parse(await readFile(new URL(`a${n}-media/manifest.json`,p)));
const [a1,a3,a4]=await Promise.all([reads(1),reads(3),reads(4)]);const contents={...a1.actors,...a3.actors,...a3.props,...a4.actors,...a4.props};
const g=await readFile(modelUrl),{ground}=readRelief(g.buffer.slice(g.byteOffset,g.byteOffset+g.byteLength));
const assets=s=>s.cast.map(o=>o.asset);const first=(lo,hi)=>score((lo+hi)/2);
const pair=(times)=>times.flatMap(t=>assets(score(t)));
test('private A4 retains its exact original English clock and verified Workshop assets',async()=>{
 const entries=[...Object.values(a4.actors),...Object.values(a4.props),a4.audio.en];
 assert.deepEqual((await readdir(new URL('a4-media/',p))).sort(),['manifest.json',...entries.map(a=>a.url)].sort());
 for(const a of entries){const sum=createHash('sha256').update(await readFile(new URL(`a4-media/${a.url}`,p))).digest('hex');assert.equal(sum,a.sha256);assert.ok(a.url.startsWith(sum.slice(0,12)+'-'));}
 assert.deepEqual(a4.audio.en.beats.map(b=>b.id),beatIds);assert.deepEqual(a4.audio.en.beats.map(b=>b.visualStart),marks.slice(0,-1));assert.deepEqual(a4.audio.en.beats.map(b=>b.visualEnd),marks.slice(1));assert.equal(a4.audio.en.duration,64.48);
});
test('A4 locations, cast and custody follow the six source beats',()=>{
 for(let i=0;i<=Math.floor(marks.at(-1)*24);i++){
  const s=score(i/24),sector=sectors.find(e=>e.key===s.location);assert.ok(sector&&view[s.site]&&titles[s.shot]);
  assert.equal(s.cast.length,new Set(s.cast.map(o=>o.name)).size);
  for(const o of s.cast){assert.ok(contents[o.asset]?.frames.some(f=>f.name===o.frame),o.asset);const y=facingGround(ground,sector.angle,o.x,o.z);assert.ok(y!==null&&y>.03,`${s.shot}/${o.asset} at ${o.x},${o.z} -> ${y}`);assert.equal(o.y,0);}
  if(s.location==='egypt')assert.ok(!assets(s).includes('binyamin'));
 }
 for(const times of [[17.15,19.02],[25.15,27.25],[40.14,44.56],[54.15,56.55]])assert.deepEqual(pair(times),ten);
 assert.deepEqual(assets(first(20.3,24.4)),['yaakov','binyamin']);assert.equal(score(58).beat,'day-three');assert.equal(score(58).quiet,true);
 assert.deepEqual([...new Set([0,10,16,27,42,51,63].map(t=>score(t).beat))],beatIds);
});
