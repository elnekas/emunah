import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {score,marks,beatIds,view,titles,nine,travelers} from '../public/olam-katan/stage/miketz-local/a5-score.js';
import {ten} from '../public/olam-katan/stage/miketz-local/a4-score.js';
import {facingGround,modelUrl,readRelief,sectors} from '../public/olam-katan/stage/miketz-local/kit.js';
const p=new URL('../public/olam-katan/stage/miketz-local/',import.meta.url);
const reads=async n=>JSON.parse(await readFile(new URL(`a${n}-media/manifest.json`,p)));
const [a3,a4,a5]=await Promise.all([reads(3),reads(4),reads(5)]);const contents={...a3.actors,...a3.props,...a4.actors,...a5.props};
const g=await readFile(modelUrl),{ground}=readRelief(g.buffer.slice(g.byteOffset,g.byteOffset+g.byteLength));
const all=(...times)=>times.flatMap(t=>score(t).cast.map(o=>o.asset));
test('A5 original audio, eight book beats and privately staged props match their hashes',async()=>{
 const entries=[...Object.values(a5.props),a5.audio.en];assert.equal(entries.length,5);
 assert.deepEqual((await readdir(new URL('a5-media/',p))).sort(),['manifest.json',...entries.map(a=>a.url)].sort());
 for(const a of entries){const sum=createHash('sha256').update(await readFile(new URL(`a5-media/${a.url}`,p))).digest('hex');assert.equal(sum,a.sha256);assert.ok(a.url.startsWith(sum.slice(0,12)+'-'));}
 assert.equal(a5.audio.en.duration,76.48);assert.deepEqual(a5.audio.en.beats,beatIds.map((id,i)=>({id,visualStart:marks[i],visualEnd:marks[i+1]})));
});
test('A5 covers the correct brother groups, separate pledges and planted props',()=>{
 for(let i=0;i<=Math.floor(marks.at(-1)*24);i++){
  const t=i/24,s=score(t),sector=sectors.find(e=>e.key===s.location);assert.ok(sector&&view[s.site]&&titles[s.shot]);
  assert.equal(s.cast.length,new Set(s.cast.map(o=>o.name)).size);
  assert.equal(s.hideSet,t>=22.25&&t<34.98);
  for(const o of s.cast){assert.ok(contents[o.asset]?.frames.some(f=>f.name===o.frame),o.asset);const y=facingGround(ground,sector.angle,o.x,o.z);assert.ok(y!==null&&y>.03,`${s.shot}/${o.asset} at ${o.x},${o.z} -> ${y}`);assert.equal(o.y,0);}
  if(t>=22.25)assert.ok(!all(t).includes('shimon'));if(t>=73.23)assert.ok(!all(t).includes('yaakov'));
 }
 assert.deepEqual(all(5.0,7.1),ten);assert.deepEqual(all(20.8),['shimon']);assert.deepEqual(all(36.4,39.3),nine);assert.equal(nine.length,9);
 assert.deepEqual(all(47),['yaakov','reuven']);assert.deepEqual(all(52),['yaakov','binyamin']);assert.deepEqual(all(62),['yaakov','yehudah']);
 assert.deepEqual(all(74,75.6),travelers);assert.equal(travelers.length,10);assert.equal(travelers.at(-1),'binyamin');assert.equal(new Set(travelers).size,10);
 assert.deepEqual(all(31),['open-silver-sack']);assert.deepEqual(all(71),['journey-gifts','silver-bundle','silver-bundle']);
});
