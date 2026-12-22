import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parshaClock} from '../public/olam-katan/stage/narration.js';
import {delta} from '../public/olam-katan/stage/locations.js';
import {relativeNode} from '../public/olam-katan/stage/native-stage.js';
test('the native atlas owns launch, the zoom menu and the stage canvas',()=>{
 const read=path=>readFileSync(new URL('../public/olam-katan/'+path,import.meta.url),'utf8');
 const html=read('index.html'),open=read('runtime/open.js');
 assert.match(open,/launchAtlas/);
 assert.doesNotMatch(open,/stage\/main|useIslandStage/);
 assert.doesNotMatch(html,/island-stage|option value="islands"/);
 for(const id of ['canvas-root','view-picker','stage-dock','btn-toggle-panel','atlas-reader-link'])assert.ok(html.includes('id="'+id+'"'));
});
test('neighbor projections preserve Olam positions across the 54/1 seam',()=>{
 const ring=Array.from({length:54},(_,i)=>{
   const angle=i*Math.PI/27-Math.PI/2;
   return {angle,x:17.2*Math.cos(angle),z:17.2*Math.sin(angle)}
 });
 ring.forEach((node,i)=>{
  for(const side of [-1,1]){
   const dest=ring[(i+side+54)%54],p=relativeNode(node,dest);
   assert.equal(Math.sign(p.x),side);
   assert.ok(Math.abs(node.x-.215*(Math.sin(node.angle)*p.x+Math.cos(node.angle)*p.z)-dest.x)<1e-8);
   assert.ok(Math.abs(node.z+.215*(Math.cos(node.angle)*p.x-Math.sin(node.angle)*p.z)-dest.z)<1e-8);
  }
 })
});
test('one clock selects the next director exactly at a boundary',()=>{
 const takes=Object.fromEntries(Array.from({length:7},(_,k)=>[k+1,{marks:[[0,0],[60,75]]}]));
 assert.equal(parshaClock({}),null);
 const clock=parshaClock(takes);assert.equal(clock.duration,420);
 for(let i=1;i<7;i++){
   assert.equal(clock.at(60*i-.001).aliyah,i);
   assert.deepEqual(clock.at(60*i),{aliyah:i+1,time:0})
 }
 assert.deepEqual(clock.at(420),{aliyah:7,time:75})
});
test('sculpt bearings follow the painted sets in the same direction',async()=>{
 const {sculpt}=await import('../public/olam-katan/stage/kit.js');
 const {_ : Group}=await import('../public/olam-katan/runtime/part-6WPW2R7B.js');
 const kit=await sculpt(),parts=kit.install(new Group());
 assert.deepEqual(parts.map(p=>p.key),['hebron','dotan','enaim','nile','potiphar','prison']);
 for(const [i,part] of parts.entries()){
  assert.ok(Math.abs(delta((55-i*60)*Math.PI/180,part.angle))<1e-5);
  assert.ok(Number.isFinite(part.groundAt(0,0)))
 }
});
