// Run with node verify-kit.mjs in the distribution directory.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {readKit,stageCue} from './kit.js';
import {_ as Group} from '../runtime/part-6WPW2R7B.js';
import {direction} from './directions.js';
import {translate,parshaClock} from './narration.js';
const read=path=>JSON.parse(fs.readFileSync(path));
const sectors=read('kit/vayeshev_stage_sectors.json');
assert.equal(createHash('sha256').update(fs.readFileSync('kit/'+sectors.model)).digest('hex'),sectors.sha256);
if(!process.argv.includes('--partial')){
 const show=parshaClock(read('rupert.json'));
 assert.equal(show.chapters.length,7);
 assert(fs.statSync('vayeshev-rupert.mp3').size>1000000);
 for(const {i,start,marks} of show.chapters){
  assert.deepEqual(show.at(start),{aliyah:i,time:0});
  if(i>1)assert.equal(show.at(start-.001).aliyah,i-1);
  for(const [recording,score] of marks.slice(0,-1)){
   const cue=show.at(start+recording);
   assert.equal(cue.aliyah,i);
   assert(Math.abs(cue.time-score)<.001);
  }
 }
 assert.equal(show.at(show.duration).aliyah,7);
}
const prev=globalThis.fetch;
globalThis.fetch=async path=>new Response(fs.readFileSync(new URL(path,import.meta.url)));
for(const painted of [false,true,'legacy','story']){
const kit=await readKit(painted),turn=new Group(),parts=kit.install(turn);

assert.equal(parts.length,6);
if(painted==='story'){
 assert.equal(createHash('sha256').update(fs.readFileSync('kit/Instinct.glb')).digest('hex'),'789c95f779de291f39aab5238a40086fe3c8c7a0986ad1c08bd356383917f75b');
 parts.forEach((p,i)=>assert(p.mesh.name.startsWith('Slice_0'+(i+1)+'_')));
 let total=0;turn.traverse(m=>{if(m.geometry)total+=m.geometry.index.count/3});assert.equal(total,54499);
 assert(parts[1].groundAt(0,-2.5)*kit.size<-.45)
}
const rupert=read('rupert.json'),seen=new Set();
let total=0,frames=0;
for(let i=1;i<=7;i++){
 const m=read(i+'.json'),director=i<7?await import('./native-film-a'+i+'-cinematic-score.js'):null;
 const take=rupert[i];
 if(!process.argv.includes('--partial'))assert(take);
 if(take){
  assert(fs.statSync(take.file).size>100000);
  const marks=take.marks;
  for(let j=1;j<marks.length;j++)assert(marks[j].every((v,k)=>v>marks[j-1][k]));
  assert(Math.abs(marks.at(-1)[1]-m.audio.en.duration)<.001);
  const sec=marks.at(-1)[0];assert(sec>=60&&sec<=90);total+=sec;
  for(let t=0;t<sec;t+=.04)assert(Math.abs(translate(marks,translate(marks,t),true)-t)<1e-4);
  for(const b of m.audio.en.beats)assert.equal(take.lines[b.id].length,b.caption.split(/(?<=[.!?])\s+/).length-1)
 }
 for(const [lang,track] of Object.entries(m.audio)){
  for(let t=0;t<track.duration;t+=.125){
   const frame=stageCue(i,direction(i,m,director,lang,t)),part=parts.find(a=>a.key===frame.location);
   assert(part);seen.add(frame.location);frames++;
   if(i===1&&frame.b.id==='rift')assert.equal(frame.cast.length,11);
   if(i===3&&frame.b.id==='stripped-and-cast'){
    const marks=frame.cast.map(p=>p.x+'/'+p.z);
    assert(new Set(marks).size===marks.length&&marks.length>=4)
   }
   for(const o of frame.cast)assert(Number.isFinite(part.groundAt(o.x,o.z*.9)))
  }
 }
}
assert.equal(seen.size,6);
if(!process.argv.includes('--partial'))assert(total>=420&&total<=600);
console.log({painted,frames,total,locations:[...seen]})
}
globalThis.fetch=prev;
