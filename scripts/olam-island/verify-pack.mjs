import fs from 'node:fs';
import assert from 'node:assert/strict';
import {acceptPack,media} from '../../public/olam-katan/stage/media.js';
import {readKit} from '../../public/olam-katan/stage/kit.js';
import {parshaClock} from '../../public/olam-katan/stage/narration.js';
import manifest from '../../public/olam-katan/stage/media-index.js';
const pack=new Blob([fs.readFileSync(process.argv[2])]);
await assert.rejects(acceptPack(pack.slice(8)));
await acceptPack(pack);
async function read(path){
 const url=media(path);assert(url.startsWith('blob:'),path);return (await fetch(url)).json()
}
const takes=await read('rupert.json'),clock=parshaClock(takes);
assert.equal(clock.chapters.length,7);
assert.equal(Math.round(clock.duration),427);
for(let i=1;i<=7;i++){
 const m=await read(i+'.json');
 for(const path of [takes[i].file,...Object.values({...m.actors,...m.props}).map(a=>a.url),...Object.values(m.audio).map(a=>a.file).filter(Boolean)]){
   assert(media(path).startsWith('blob:'),path)
 }
}
for(const path of Object.keys(manifest.entries).filter(p=>p.endsWith('.mp3'))){
 const r=await fetch(media(path));
 assert.equal(r.headers.get('content-type'),'audio/mpeg');
 assert.equal((await r.blob()).size,manifest.entries[path][1])
}
const version=media('kit/Instinct.glb').startsWith('blob:')?'story':'legacy';
const kit=await readKit(version);assert.equal(kit.painted,version);
console.log('Checked all seven books, cast, props, audio tracks and textured model from local pack.');
