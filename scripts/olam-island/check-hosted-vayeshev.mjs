// Opt-in network check of the approved Base44 Vayeshev reference. Run with Node 24.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadHosted,media} from '../../public/olam-katan/stage/media.js';
import {readKit,stageCue} from '../../public/olam-katan/stage/kit.js';
import {direction} from '../../public/olam-katan/stage/directions.js';
import {parshaClock} from '../../public/olam-katan/stage/narration.js';
import {_ as Group} from '../../public/olam-katan/runtime/part-6WPW2R7B.js';
await loadHosted();
const read = async key => (await fetch(media(key))).json();
const bytes = new Uint8Array(await (await fetch(media('kit/Instinct.glb'))).arrayBuffer());
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  '789c95f779de291f39aab5238a40086fe3c8c7a0986ad1c08bd356383917f75b');
const kit = await readKit('story'), root = new Group(), parts = kit.install(root);
assert.equal(parts.length,6);
let triangles=0;
root.traverse(o=>{if(o.geometry) triangles+=o.geometry.index.count/3});
assert.equal(triangles,54499);
assert(parts.find(p=>p.key==='dotan').groundAt(0,-2.5)*kit.size < -.45);
const clock=parshaClock(await read('rupert.json'));
assert.equal(Math.round(clock.duration),427);
const audio=await fetch(media('vayeshev-rupert.mp3'),{method:'HEAD'});
assert(audio.ok);
const seen=new Set();
let samples=0;
for(const {i,start,marks} of clock.chapters){
  assert.deepEqual(clock.at(start),{aliyah:i,time:0});
  const book=await read(i+'.json');
  const score=i<7?await import('../../public/olam-katan/stage/native-film-a'+i+'-cinematic-score.js'):null;
  for(let t=0;t<marks.at(-1)[0];t+=.125){
    const {time}=clock.at(start+t);
    const cue=stageCue(i,direction(i,book,score,'en',time));
    const set=parts.find(p=>p.key===cue.location);
    assert(set, cue.location);
    seen.add(set.key);samples++;
    if(i===1&&cue.b.id==='rift')assert.equal(cue.cast.length,11);
    for(const o of cue.cast){
      const a=book.actors[o.asset]||book.props[o.asset];
      assert(a?.frames.some(f=>f.name===o.frame),[i,cue.b.id,o.asset,o.frame].join('/'));
      assert(media(a.url).startsWith('blob:'),a.url);
      assert(Number.isFinite(set.groundAt(o.x,o.z*.90)));
    }
  }
}
assert.equal(seen.size,6);
console.log({triangles,samples,duration:clock.duration,sets:[...seen]});
