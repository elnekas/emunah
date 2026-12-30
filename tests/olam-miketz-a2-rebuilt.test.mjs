import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {marks,beatIds,servants,score} from '../public/olam-katan/stage/miketz-local/a2-score.js';
const home=new URL('../public/olam-katan/stage/miketz-local/',import.meta.url);
const json=async name=>JSON.parse(await readFile(new URL(name,home),'utf8'));
const sha=async name=>createHash('sha256').update(await readFile(new URL(name,home))).digest('hex');
test('A2 chapter clock retains all six historical cuts and pins only the returned recording',async()=>{
 const book=await json('a2-media/manifest.json'),audio=book.audio.en;
 assert.equal(book.parshaId,10);assert.equal(book.aliyah,2);
 assert.equal(audio.duration,69.92);
 assert.deepEqual(audio.beats.map(b=>b.id),beatIds);
 assert.deepEqual([0,...audio.beats.map(b=>b.visualEnd)],marks);
 for(let i=0;i<beatIds.length;i++)assert.equal(score(marks[i]).beat,beatIds[i]);
 assert.equal(score(80).beat,'recognition');
 assert.equal(await sha(`a2-media/${audio.url}`),audio.sha256);
 assert.equal(audio.sha256,'260a8c73e2ce6618506b74e1d119f595ed10a8364132e704766ba542aadedf29');
});
test('A2 retains the two separately counted herds, grain recollections, and the distinct cards',()=>{
 for(const [t,shot,n] of [[14,'healthy',7],[17,'gaunt',7],[20.5,'full',1],[22.5,'scorched',1]]){
  const f=score(t);assert.equal(f.cast.length,n);assert.equal(f.shot,shot);assert.equal(f.memory,true);
 }
 assert.equal(score(24).insight,'years');assert.equal(score(43).insight,'years');
 assert.equal(score(56).insight,'reserve');assert.equal(score(67).servants,true);assert.equal(servants.length,2);
});
test('All six approved A1 textures referenced in A2 are present and byte-exact to the A1 manifest',async()=>{
 const m=await json('a1-media/manifest.json');
 for(const item of [m.actors.pharaoh,m.actors.courtYosef,...['healthy','gaunt','full','scorched'].map(k=>m.props[k])])assert.equal(await sha(`a1-media/${item.url}`),item.sha256);
});
