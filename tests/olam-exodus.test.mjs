import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {GLTFLoader} from '../public/olam-katan/stage/exodus/vendor.js';
import {installed} from '../public/olam-katan/stage/installed.js';
import {g as parshas} from '../public/olam-katan/runtime/part-6WPW2R7B.js';
const read=name=>readFile(new URL('../public/olam-katan/stage/exodus/'+name,import.meta.url));
const hashes={
 13:'ff956fb89d90dbb035c41dd8038d4bdbac5f7b0289c60dfe6f5827cce749ed45',
 14:'ebaef64846e8712b8e023da4c3378f3da7bc97eb609294e01b27f6196d667403',
 15:'4a88ca9b7cc5cb89c642513954741b7513005a26d0d8f211700a9fdda96f5944'
};
const verse=s=>{const [c,v]=s.split(':').map(Number);return c*1000+v};
for(const id of [14,15,...(installed.includes(13)?[13]:[])])test('Stage '+id+' matches the delivered island, scenes and aliyah boundaries',async()=>{
 assert.ok(installed.includes(id));
 const glb=await read(id+'.glb');
 assert.equal(createHash('sha256').update(glb).digest('hex'),hashes[id]);
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'');
 const {frames,slices}=JSON.parse(await read(id+'.json'));
 assert.equal(frames.length,[11,16,17][id-13]);
 assert.equal(new Set(frames.map(f=>f.id)).size,frames.length);
 assert.deepEqual([...new Set(frames.map(f=>f.aliyah))],[1,2,3,4,5,6,7]);
 const catalog=JSON.parse(await read(id===13?'shemot-cast.json':'cast.json'));
 for(const s of slices)assert.ok(scene.getObjectByName(s.root),s.root);
 for(const f of frames){
  assert.ok(f.title&&f.caption&&f.ref);
  assert.ok(f.panel||slices.some(s=>s.id===f.set));
  const [lo,hi]=parshas[id-1].aliyot[f.aliyah-1].verses.split('–');
  const start=verse(f.ref.split(' ')[1].split(/[–,;-]/)[0]);
  assert.ok(start>=verse(lo)&&start<=verse(hi.includes(':')?hi:lo.split(':')[0]+':'+hi),f.id);
  for(const [name] of f.actors??[])assert.ok(catalog.actors[name],name);
  for(const [,,,name] of f.cast??[])assert.ok(catalog.actors[name],name);
  for(const p of f.props??[]){
   if(Array.isArray(p))assert.ok(catalog.props[p[3]],p[3]);
   else assert.ok((await read('shots15.js')).toString().includes("'"+p+"'"),p);
  }
 }
});
