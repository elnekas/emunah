import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const assets=new URL('../public/olam-katan/stage/vayigash-local/source/vayigash/',import.meta.url);
const data=async name=>JSON.parse(await readFile(new URL(name,assets),'utf8'));


test('Reviewed GLB contains the three authored set groups on one terrain',async()=>{
 const file=await readFile(new URL('vayigash_relief_review.glb',assets));
 assert.equal(file.readUInt32LE(),0x46546c67);assert.equal(file.readUInt32LE(4),2);assert.equal(file.readUInt32LE(8),file.length);
 assert.equal(createHash('sha256').update(file).digest('hex'),'b805939fbf95d813e5d08af6b5d7c808b2a701bbb8b621cc00ffdf447863389a');
 const payload=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)));
 const roots=payload.scenes[payload.scene].nodes.map(i=>payload.nodes[i].name);
 for(const name of ['Vayigash_Continuous_Terrain','Set_01_Egypt_Court','Set_02_Canaan_And_Beer_Sheva','Set_03_Goshen_Floodplain'])assert.ok(roots.includes(name),name);
});

test('A1 uses the reviewed six-beat clock, texts and original Chris bytes',async()=>{
 const [book,times,voice]=await Promise.all([data('books/a1.json'),data('books/a1-clock.json'),readFile(new URL('voice/a1-chris.mp3',assets))]);
 assert.equal(createHash('sha256').update(voice).digest('hex'),'426abbb990a22828bd7f9f42b2de7b3a557b379fad411950899d653ba7a16f5d');
 assert.deepEqual(times,[0,8.72,19.84,29.75,39.48,51.88,62.25]);
 assert.equal(book.beats.length,6);assert.equal(new Set(book.beats.map(b=>b.id)).size,6);
 assert.ok(book.beats.every(b=>b.refs&&b.en));
});
