import test from 'node:test';
import assert from 'node:assert/strict';
import {useIslandStage} from '../public/olam-katan/runtime/island-entry.js';
import {parshaClock} from '../public/olam-katan/stage/narration.js';
import {delta,layouts} from '../public/olam-katan/stage/locations.js';
import {angle,mod,R} from '../public/olam-katan/stage/world.js';
test('weekly parsha, study links and island deep links stay distinct',()=>{
 const opens=q=>useIslandStage(new URLSearchParams(q));
 for(let id=1;id<=54;id++)assert.ok(opens('entry=parsha:'+id+'&atlas=islands'));
 for(const q of ['entry=item:menorah','entry=actor:yosef','entry=tier:moach','entry=parsha:9&atlas=reader','entry=parsha:9&atlas=study','entry=parsha:9&mefaresh=rashi','entry=parsha:55']) assert.equal(opens(q),false)
});
test('ring wraps in both directions and each deck covers one revolution',()=>{
 assert.equal(mod(-1),53);assert.equal(mod(54),0);
 for(let i=0;i<54;i++){
  assert.ok(Math.abs(delta(angle(i),angle(mod(i+1)))+Math.PI/27)<1e-8);
  assert.ok(R>0)
 }
 for(const plan of Object.values(layouts))assert.ok(Math.abs(plan.reduce((n,p)=>n+p.width,0)-2*Math.PI)<1e-9)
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
